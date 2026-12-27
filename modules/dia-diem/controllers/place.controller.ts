"use server";
import { sql, isUUID } from "@/shared/db/db";
import { clientIp, limited } from "@/shared/lib/rate";
import { after } from "next/server";
import { connected } from "@/shared/db/config";
import { coordinates } from "@/shared/lib/geo";
import { categories } from "@/modules/dia-diem/models/categories";
import { oldCommunesOf } from "@/shared/content/communes";
import { listCommunes } from "@/shared/content/content.model";
import { notify } from "@/shared/lib/notify";
import { reviewPost } from "@/shared/lib/ai-review";
import { getT } from "@/shared/i18n/server";
import type { PlaceCategory, Report } from "@/shared/types/database";
export type Result = { ok: boolean; message: string };
const val = (f: FormData, k: string) => String(f.get(k) || "").trim();
const fail = (message: string) => ({ ok: false, message });
const ok = { ok: true, message: "" };
export async function contribute(f: FormData): Promise<Result> {
  const t = await getT();
  if (val(f, "website_url")) return ok;
  if (!connected) return fail(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận địa điểm."));
  if (limited("place:" + (await clientIp()), 5, 60 * 60_000))
    return fail(t("Bạn gửi quá nhiều địa điểm. Vui lòng thử lại sau ít phút."));
  const text = (k: string) => val(f, k);
  const name = text("name"),
    category = text("category") as PlaceCategory,
    short_description = text("short_description"),
    description = text("description"),
    address_new = text("address_new"),
    commune_new = text("commune_new");
  const lat = Number(text("lat")),
    lng = Number(text("lng")),
    images = f.getAll("image").map(String);
  const communes = await listCommunes();
  if (
    !name ||
    name.length > 180 ||
    !Object.hasOwn(categories, category) ||
    !short_description ||
    short_description.length > 160 ||
    !description ||
    description.length > 10000 ||
    !address_new ||
    !communes.some((c) => c.name === commune_new) ||
    (text("opening_hours") &&
      !["Cả ngày", "Liên hệ trước"].includes(text("opening_hours")) &&
      !/^([01]\d|2[0-3]):[0-5]\d – ([01]\d|2[0-3]):[0-5]\d$/.test(text("opening_hours"))) ||
    (text("commune_old") && !oldCommunesOf(communes, commune_new).includes(text("commune_old"))) ||
    !text("lat") ||
    !text("lng") ||
    !coordinates(lat, lng)
  )
    return fail(t("Kiểm tra thông tin bắt buộc và tọa độ."));
  const root = "https://res.cloudinary.com/" + process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME + "/image/upload/";
  if (images.length > 3 || images.some((src) => !src.startsWith(root))) return fail(t("Ảnh tải lên chưa hợp lệ."));
  try {
    await sql(
      `insert into thangbinh.places(name,category,short_description,description,address_new,commune_new,commune_old,lat,lng,images,contributor_name,contributor_note,price_range,opening_hours,status)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending')`,
      [
        name,
        category,
        short_description,
        description,
        address_new,
        commune_new,
        text("commune_old") || null,
        lat,
        lng,
        images,
        (text("contributor_name") || "Người con Thăng Bình").slice(0, 80),
        text("contributor_note") || null,
        text("price_range") || null,
        text("opening_hours") || null,
      ],
    );
  } catch {
    return fail(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("📍 Địa điểm chờ duyệt\n" + name + " · " + commune_new));
  return ok;
}
export async function reportPlace(f: FormData): Promise<Result> {
  const t = await getT();
  if (val(f, "website_url")) return ok;
  if (!connected) return fail(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận báo cáo."));
  const place_id = val(f, "place_id"),
    details = val(f, "details"),
    report_type = val(f, "report_type") as Report["report_type"];
  if (!["closed", "wrong_address", "wrong_info", "spam"].includes(report_type) || !details || details.length > 4000)
    return fail(t("Vui lòng chọn lý do và mô tả sai sót."));
  if (!isUUID(place_id)) return fail(t("Địa điểm không hợp lệ."));
  if (limited("report:" + (await clientIp()), 10, 60 * 60_000))
    return fail(t("Bạn gửi quá nhiều báo cáo. Vui lòng thử lại sau ít phút."));
  try {
    const r = await sql(
      `insert into thangbinh.reports(place_id,report_type,details,reporter_contact)
       select $1::uuid,$2::text,$3::text,$4::text where exists(select 1 from thangbinh.places where id=$1::uuid and status='approved')`,
      [place_id, report_type, details, val(f, "reporter_contact").slice(0, 200) || null],
    );
    if (!r.rowCount) return fail(t("Địa điểm không tồn tại hoặc chưa được duyệt."));
  } catch {
    return fail(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("⚑ Báo cáo địa điểm\n" + report_type + " · " + place_id));
  return ok;
}

export async function submitNote(f: FormData): Promise<Result> {
  const t = await getT();
  if (val(f, "website_url")) return ok;
  if (!connected) return fail(t("Góc cộng đồng chưa kết nối kho dữ liệu. Nội dung của bạn vẫn ở trong biểu mẫu."));
  const author = val(f, "author"),
    body = val(f, "body"),
    place_id = val(f, "place_id");
  if (!author || author.length > 80 || body.length < 10 || body.length > 1500 || !place_id)
    return fail(t("Chọn địa điểm, nhập tên và viết chia sẻ từ 10 đến 1.500 ký tự."));
  if (!isUUID(place_id)) return fail(t("Địa điểm không hợp lệ."));
  if (limited("note:" + (await clientIp()), 10, 60 * 60_000))
    return fail(t("Bạn gửi quá nhiều chia sẻ. Hãy thử lại sau ít phút."));
  let id = "";
  try {
    const r = await sql<{ id: string }>(
      `insert into thangbinh.community_notes(place_id,author,body) select $1::uuid,$2::text,$3::text where exists(select 1 from thangbinh.places where id=$1::uuid and status='approved') returning id`,
      [place_id, author, body],
    );
    id = r.rows[0]?.id ?? "";
    if (!r.rowCount) return fail(t("Địa điểm không tồn tại hoặc chưa được duyệt."));
  } catch {
    return fail(t("Kết nối bị gián đoạn. Hãy thử lại."));
  }
  after(() => notify("💬 Chia sẻ chờ duyệt · " + author));
  after(() => reviewPost("community_notes", id, body));
  return ok;
}
