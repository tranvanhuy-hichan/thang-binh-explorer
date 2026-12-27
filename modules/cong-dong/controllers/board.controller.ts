"use server";
import { after } from "next/server";
import { sql, isUUID } from "@/shared/db/db";
import { connected } from "@/shared/db/config";
import { coordinates } from "@/shared/lib/geo";
import { listCommunes } from "@/shared/content/content.model";
import { clientIp, limited } from "@/shared/lib/rate";
import { notify } from "@/shared/lib/notify";
import { reviewPost } from "@/shared/lib/ai-review";
import { getT } from "@/shared/i18n/server";
import { normalizePhone } from "@/shared/lib/phone";
import { isUploadedImage } from "@/shared/lib/upload-url";
import {
  BODY_MAX,
  BODY_MIN,
  FLOOD_HOURS,
  KEEP_DAYS,
  RIDE_AHEAD_DAYS,
  isBoardKind,
  todayInVietnam,
  type BoardKind,
} from "@/modules/cong-dong/models/board-kinds";
import type { Result } from "@/modules/dia-diem/controllers/place.controller";

const HOUR = 60 * 60_000;
const value = (form: FormData, key: string) => String(form.get(key) || "").trim();
const fail = (message: string): Result => ({ ok: false, message });

function expiryOf(kind: BoardKind, travelDate: string): Date {
  if (kind === "ride") return new Date(travelDate + "T23:59:59+07:00");
  if (kind === "flood") return new Date(Date.now() + FLOOD_HOURS * HOUR);
  return new Date(Date.now() + KEEP_DAYS * 24 * HOUR);
}

export async function submitPost(form: FormData): Promise<Result> {
  const t = await getT();
  if (value(form, "website_url")) return { ok: true, message: "" };
  if (!connected) return fail(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận tin."));

  const kind = value(form, "kind");
  if (!isBoardKind(kind)) return fail(t("Chọn loại tin."));
  const isFlood = kind === "flood";

  const body = value(form, "body");
  if (body.length < BODY_MIN || body.length > BODY_MAX) return fail(t("Nội dung cần từ 10 đến 500 ký tự."));
  if (/https?:|www\./i.test(body)) return fail(t("Tin không được chứa đường dẫn."));

  const commune = value(form, "commune");
  const communes = await listCommunes();
  if (!communes.some((c) => c.name === commune)) return fail(t("Chọn xã."));

  const rawPhone = value(form, "phone");
  const phone = normalizePhone(rawPhone);
  if (rawPhone && !phone) return fail(t("Số điện thoại chưa đúng."));
  if (!isFlood && !phone) return fail(t("Nhập số điện thoại để bà con liên hệ."));
  if (phone && value(form, "consent") !== "yes") return fail(t("Cần đồng ý hiển thị số điện thoại."));

  let side: string | null = null;
  if (!isFlood) {
    side = value(form, "side");
    if (side !== "seek" && side !== "offer") return fail(t("Chọn loại tin."));
  }

  let travelDate = "";
  if (kind === "ride") {
    travelDate = value(form, "travel_date");
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(travelDate);
    if (!isDate || travelDate < todayInVietnam() || travelDate > todayInVietnam(RIDE_AHEAD_DAYS))
      return fail(t("Chọn ngày đi từ hôm nay trở đi."));
  }

  let lat: number | null = null;
  let lng: number | null = null;
  if (isFlood) {
    lat = Number(value(form, "lat"));
    lng = Number(value(form, "lng"));
    if (!value(form, "lat") || !value(form, "lng") || !coordinates(lat, lng))
      return fail(t("Chọn vị trí ngập trên bản đồ."));
  }

  const image = value(form, "image");
  if (image && !isUploadedImage(image)) return fail(t("Ảnh tải lên chưa hợp lệ."));

  if (limited("board:" + (await clientIp()), 5, HOUR)) return fail(t("Bạn gửi quá nhiều tin. Vui lòng thử lại sau."));

  // Tin báo ngập hiện ngay vì chờ duyệt thì quá muộn; các tin khác vẫn duyệt trước.
  const status = isFlood ? "approved" : "pending";
  let id = "";
  try {
    const saved = await sql<{ id: string }>(
      `insert into thangbinh.board_posts(kind,side,body,author,phone,commune,image,lat,lng,travel_date,status,expires_at)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
      [
        kind,
        side,
        body,
        value(form, "author").slice(0, 80),
        phone || null,
        commune,
        image || null,
        lat,
        lng,
        travelDate || null,
        status,
        expiryOf(kind, travelDate),
      ],
    );
    id = saved.rows[0]?.id ?? "";
  } catch {
    return fail(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() =>
    notify((isFlood ? "🌊 Báo ngập (đã hiện ngay)" : "📌 Bảng tin chờ duyệt") + " · " + commune + "\n" + body),
  );
  after(() => reviewPost("board_posts", id, body));
  return { ok: true, message: "" };
}

export async function reportPost(id: string): Promise<Result> {
  const t = await getT();
  if (!connected || !isUUID(id)) return fail(t("Yêu cầu không hợp lệ."));
  // Mỗi người chỉ được tính một lần cho một tin trong ngày.
  if (limited("board-report:" + (await clientIp()) + ":" + id, 1, 24 * HOUR)) return { ok: true, message: "" };
  try {
    await sql("update thangbinh.board_posts set reports=reports+1 where id=$1 and status='approved'", [id]);
  } catch {
    return fail(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("⚑ Có người báo tin xấu trên bảng tin · " + id));
  return { ok: true, message: "" };
}
