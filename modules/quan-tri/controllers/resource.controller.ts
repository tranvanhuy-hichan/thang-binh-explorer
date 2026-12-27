"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/modules/quan-tri/auth/auth";
import { sql, PUBLIC_TAG } from "@/shared/db/db";
import { slugify } from "@/shared/lib/geo";
import { clean, Invalid } from "@/modules/quan-tri/models/clean";
import { fieldsOf, findResource } from "@/modules/quan-tri/models/resources";
import { load } from "@/modules/quan-tri/models/resource.model";
import type { Values } from "@/modules/quan-tri/models/types";
import { normalizePhone } from "@/shared/lib/phone";

export type SaveResult = { error?: string; ok?: string; id?: string };

/** Lưu (id có giá trị) hoặc thêm mới (id rỗng) một mục của bất kỳ loại nội dung nào. */
export async function saveResource(slug: string, id: string, values: { vi: Values; en: Values }): Promise<SaveResult> {
  if (!(await isAdmin())) return { error: "Phiên quản trị đã hết hạn. Hãy đăng nhập lại." };
  const r = await findResource(slug);
  if (!r || (!id && r.noCreate)) return { error: "Yêu cầu không hợp lệ." };
  const current = id ? (await load(r, id))[0] : undefined;
  if (id && !current) return { error: "Mục này không còn tồn tại." };

  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
  const prefix = `https://res.cloudinary.com/${cloud}/image/upload/`;
  const known = JSON.stringify(current?.data ?? {});
  const allowed = (url: string) =>
    known.includes(JSON.stringify(url)) || (!!cloud && url.startsWith(prefix) && !/\s/.test(url));

  let data: Values, en: Values;
  try {
    ({ data, en } = clean(
      fieldsOf(r),
      {
        ...values?.vi,
        ...Object.fromEntries(
          fieldsOf(r)
            .filter((f) => current && f.lockOnEdit)
            .map((f) => [f.name, current!.data[f.name]]),
        ),
      },
      values?.en,
      { allowed },
    ));
  } catch (e) {
    if (e instanceof Invalid) return { error: e.message };
    throw e;
  }
  const i18n = JSON.stringify({ en });
  // Loại không có ô thứ tự thì giữ nguyên thứ tự đang có.
  const order = Number((fieldsOf(r).some((f) => f.name === "position") ? data.position : current?.data.position) ?? 0);
  delete data.position;
  if (r.slug === "cau-do" && Number(data.answer) >= (data.options as string[]).length)
    return { error: "Đáp án đúng phải là một trong các dòng đã nhập." };

  if (r.slug === "cho-que") {
    data.phone = normalizePhone(String(data.phone));
    if (!data.phone) return { error: "Số điện thoại chưa đúng." };
  }

  let created = "";
  try {
    const kind = r.store.kind;
    if (kind === "places" || kind === "festivals" || kind === "producers") {
      if (kind === "festivals") {
        data.event_days ??= 1;
        data.event_every ??= 1;
        if (data.event_calendar && (!data.event_month || !data.event_day))
          return { error: "Đã chọn lịch thì cần nhập cả ngày và tháng." };
        if (data.event_calendar === "lunar" && Number(data.event_day) > 30)
          return { error: "Tháng âm lịch không quá 30 ngày." };
      } else if (kind === "places") {
        data.contributor_name ??= "Người con Thăng Bình";
      } else if (data.verified === "true") {
        data.confirmed_at = new Date().toISOString();
      }
      if (kind !== "producers") data.sources = JSON.stringify(data.sources);
      // Tên cột lấy từ khai báo trường của máy chủ, giá trị luôn qua tham số.
      const cols = [...Object.keys(data), "i18n"];
      const params: unknown[] = [...Object.values(data), i18n];
      if (id) {
        const set = cols.map((c, i) => `${c}=$${i + 2}`);
        // $1 là id nên tham số của cột status lùi thêm một vị trí.
        if (kind === "places")
          set.push(
            `approved_at=case when $${cols.indexOf("status") + 2}::text='approved' then coalesce(approved_at, now()) end`,
          );
        await sql(`update thangbinh.${kind} set ${set.join(",")} where id=$1`, [id, ...params]);
      } else {
        const statusAt = `$${cols.indexOf("status") + 1}::text`;
        const names = [...cols],
          marks = cols.map((_, i) => `$${i + 1}`);
        if (kind === "places") {
          names.push("approved_at");
          marks.push(`case when ${statusAt}='approved' then now() end`);
        } else if (kind === "festivals") {
          names.push("slug");
          marks.push(`$${cols.length + 1}`);
          const base = slugify(String(data.name)) || "le-hoi";
          const taken = await sql("select 1 from thangbinh.festivals where slug=$1", [base]);
          params.push(taken.rowCount ? `${base}-${randomUUID().slice(0, 8)}` : base);
        }
        created = (
          await sql<{ id: string }>(
            `insert into thangbinh.${kind}(${names.join(",")}) values(${marks.join(",")}) returning id`,
            params,
          )
        ).rows[0].id;
      }
    } else {
      const patch = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== null && v !== ""));
      let key = id;
      if (!key) {
        if (kind === "offices") key = `${data.name}-${data.code}`;
        else if (r.store.kind === "content" && (r.store.type === "commune" || r.store.type === "service"))
          key = String(data[r.keyFrom!]);
        else key = slugify(String(data[r.keyFrom!] ?? "")).slice(0, 80) || randomUUID().slice(0, 8);
        const taken =
          r.store.kind === "content"
            ? await sql("select 1 from thangbinh.content where type=$1 and key=$2", [r.store.type, key])
            : await sql(`select 1 from thangbinh.${kind} where key=$1`, [key]);
        if (taken.rowCount) {
          if (["xa", "loai-co-quan"].includes(r.slug)) return { error: "Đã có mục trùng mã này." };
          key = `${key}-${randomUUID().slice(0, 6)}`;
        }
        created = key;
      }
      if (kind === "guides") patch.slug = key;
      // Bỏ các trường đang quản lý rồi ghi giá trị mới, giữ nguyên trường khác trong data.
      const managed = fieldsOf(r).flatMap((f) => (f.type === "location" ? ["lat", "lng"] : [f.name]));
      const json = JSON.stringify(patch);
      if (r.store.kind === "content") {
        const type = r.store.type;
        if (id)
          await sql(
            "update thangbinh.content set data=(data - $3::text[]) || $4::jsonb, position=$5, i18n=$6 where type=$1 and key=$2",
            [type, key, managed, json, order, i18n],
          );
        else
          await sql("insert into thangbinh.content(type,key,position,data,i18n) values($1,$2,$3,$4,$5)", [
            type,
            key,
            order,
            json,
            i18n,
          ]);
      } else if (id) {
        await sql(
          `update thangbinh.${kind} set data=(data - $2::text[]) || $3::jsonb, position=$4, i18n=$5 where key=$1`,
          [key, managed, json, order, i18n],
        );
      } else {
        await sql(`insert into thangbinh.${kind}(key,position,data,i18n) values($1,$2,$3,$4)`, [
          key,
          order,
          json,
          i18n,
        ]);
      }
    }
  } catch (e) {
    console.error("saveResource", slug, e instanceof Error ? e.message : e);
    if ((e as { code?: string }).code === "23505") return { error: "Đã có mục trùng số điện thoại hoặc mã." };
    return { error: "Không lưu được. Kiểm tra dữ liệu và kết nối." };
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu.", id: created || undefined };
}

export async function deleteResource(slug: string, id: string): Promise<void> {
  if (!(await isAdmin())) throw new Error("Phiên quản trị đã hết hạn.");
  const r = await findResource(slug);
  if (!r || r.noDelete || !id) return;
  const kind = r.store.kind;
  if (kind === "places" || kind === "festivals" || kind === "producers")
    await sql(`delete from thangbinh.${kind} where id::text=$1`, [id]);
  else if (r.store.kind === "content")
    await sql("delete from thangbinh.content where type=$1 and key=$2", [r.store.type, id]);
  else await sql(`delete from thangbinh.${kind} where key=$1`, [id]);
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
}
