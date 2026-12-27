import "server-only";
import { sql, isUUID } from "@/shared/db/db";
import type { Resource, Store, Values } from "./types";

export type Record_ = { id: string; data: Values; en: Values };

type Row = { id: string; data: Values; en: Values | null };

/** Đọc bản ghi gốc tiếng Việt (không dịch) cùng phần tiếng Anh. */
export async function load(r: Resource, id?: string): Promise<Record_[]> {
  const k = r.store.kind;
  const params: unknown[] = [];
  let query: string;
  if (k === "places" || k === "festivals" || k === "producers") {
    query = `select id::text, to_jsonb(x) - 'i18n' as data, i18n->'en' as en from thangbinh.${k} x`;
    if (id !== undefined) {
      if (!isUUID(id)) return [];
      query += " where id=$1";
      params.push(id);
    }
    query += k === "festivals" ? " order by name" : " order by created_at desc, id limit 5000";
  } else if (r.store.kind === "content") {
    query = `select key as id, data || jsonb_build_object('position', position) as data, i18n->'en' as en from thangbinh.content where type=$1`;
    params.push(r.store.type);
    if (id !== undefined) {
      query += " and key=$2";
      params.push(id);
    }
    query += " order by position, key";
  } else {
    query = `select key as id, data || jsonb_build_object('position', position) as data, i18n->'en' as en from thangbinh.${k}`;
    if (id !== undefined) {
      query += " where key=$1";
      params.push(id);
    }
    query += " order by position, key";
  }
  const { rows } = await sql<Row>(query, params);
  return rows.map((row) => {
    const data = { ...row.data };
    // Khóa bảng của xã và loại cơ quan chính là tên/mã.
    if (r.store.kind === "content" && r.store.type === "commune") data.name = row.id;
    if (r.store.kind === "content" && r.store.type === "service") data.code = row.id;
    return { id: row.id, data, en: row.en ?? {} };
  });
}

/* Tên bảng và tên cột lấy từ khai báo của máy chủ; giá trị người dùng nhập luôn đi qua tham số. */

export type RowKind = "places" | "festivals" | "producers";
/** places, festivals, producers mỗi ô là một cột; các loại còn lại lưu cả bản ghi trong cột data. */
export function isRowKind(kind: Store["kind"]): kind is RowKind {
  return kind === "places" || kind === "festivals" || kind === "producers";
}

export async function updateRow(kind: RowKind, id: string, data: Values, i18n: string): Promise<void> {
  const columns = [...Object.keys(data), "i18n"];
  const assignments = columns.map((column, index) => `${column}=$${index + 2}`);
  if (kind === "places") {
    // $1 là id nên tham số của cột status lùi thêm một vị trí.
    const statusAt = `$${columns.indexOf("status") + 2}::text`;
    assignments.push(`approved_at=case when ${statusAt}='approved' then coalesce(approved_at, now()) end`);
  }
  const params = [id, ...Object.values(data), i18n];
  await sql(`update thangbinh.${kind} set ${assignments.join(",")} where id=$1`, params);
}

/** slug chỉ dùng cho lễ hội. Trả mã bản ghi mới. */
export async function insertRow(kind: RowKind, data: Values, i18n: string, slug?: string): Promise<string> {
  const names = [...Object.keys(data), "i18n"];
  const marks = names.map((_, index) => `$${index + 1}`);
  const params: unknown[] = [...Object.values(data), i18n];
  if (kind === "places") {
    const statusAt = `$${names.indexOf("status") + 1}::text`;
    names.push("approved_at");
    marks.push(`case when ${statusAt}='approved' then now() end`);
  }
  if (slug !== undefined) {
    names.push("slug");
    params.push(slug);
    marks.push(`$${params.length}`);
  }
  const { rows } = await sql<{ id: string }>(
    `insert into thangbinh.${kind}(${names.join(",")}) values(${marks.join(",")}) returning id`,
    params,
  );
  return rows[0].id;
}

export async function isFestivalSlugTaken(slug: string): Promise<boolean> {
  const taken = await sql("select 1 from thangbinh.festivals where slug=$1", [slug]);
  return Boolean(taken.rowCount);
}

export async function isKeyTaken(store: Store, key: string): Promise<boolean> {
  if (store.kind === "content") {
    const taken = await sql("select 1 from thangbinh.content where type=$1 and key=$2", [store.type, key]);
    return Boolean(taken.rowCount);
  }
  const taken = await sql(`select 1 from thangbinh.${store.kind} where key=$1`, [key]);
  return Boolean(taken.rowCount);
}

export type Entry = { key: string; managed: string[]; data: string; position: number; i18n: string };

/** Bỏ các trường đang quản lý rồi ghi giá trị mới, giữ nguyên trường khác trong data. */
export async function updateEntry(store: Store, entry: Entry): Promise<void> {
  const { key, managed, data, position, i18n } = entry;
  if (store.kind === "content") {
    await sql(
      "update thangbinh.content set data=(data - $3::text[]) || $4::jsonb, position=$5, i18n=$6 where type=$1 and key=$2",
      [store.type, key, managed, data, position, i18n],
    );
    return;
  }
  await sql(
    `update thangbinh.${store.kind} set data=(data - $2::text[]) || $3::jsonb, position=$4, i18n=$5 where key=$1`,
    [key, managed, data, position, i18n],
  );
}

export async function insertEntry(store: Store, entry: Entry): Promise<void> {
  const { key, data, position, i18n } = entry;
  if (store.kind === "content") {
    await sql("insert into thangbinh.content(type,key,position,data,i18n) values($1,$2,$3,$4,$5)", [
      store.type,
      key,
      position,
      data,
      i18n,
    ]);
    return;
  }
  await sql(`insert into thangbinh.${store.kind}(key,position,data,i18n) values($1,$2,$3,$4)`, [
    key,
    position,
    data,
    i18n,
  ]);
}

export async function removeRecord(store: Store, id: string): Promise<void> {
  if (isRowKind(store.kind)) {
    await sql(`delete from thangbinh.${store.kind} where id::text=$1`, [id]);
  } else if (store.kind === "content") {
    await sql("delete from thangbinh.content where type=$1 and key=$2", [store.type, id]);
  } else {
    await sql(`delete from thangbinh.${store.kind} where key=$1`, [id]);
  }
}

/** Danh sách xã, loại cơ quan và địa điểm cho các ô chọn của biểu mẫu. */
export async function loadFormOptions() {
  const [content, places] = await Promise.all([
    sql<{ type: string; key: string; title: string }>(
      `select type, key, data->>'title' as title from thangbinh.content where type in ('commune','service') order by type, position, key`,
    ),
    sql<{ slug: string; name: string }>(
      "select slug, name from thangbinh.places where status='approved' order by name",
    ),
  ]);
  return [content.rows, places.rows] as const;
}
