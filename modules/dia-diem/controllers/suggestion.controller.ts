"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { connected } from "@/shared/db/config";
import { PUBLIC_TAG, isUUID, sql } from "@/shared/db/db";
import { getT } from "@/shared/i18n/server";
import { notify } from "@/shared/lib/notify";
import { clientIp, limited } from "@/shared/lib/rate";
import { MAX_ACCURACY_M, MAX_PLACE_IMAGES, isNearThangBinh } from "@/modules/dia-diem/models/suggestion.rules";

export type SuggestionResult = { ok: boolean; message: string };

const LOCATIONS_PER_HOUR = 10;
const PHOTOS_PER_HOUR = 5;
const PHOTO_CREDIT = "Người con Thăng Bình";

async function findPlace(placeId: string) {
  if (!isUUID(placeId)) return null;
  const { rows } = await sql<{ name: string }>("select name from thangbinh.places where id=$1 and status='approved'", [
    placeId,
  ]);
  return rows[0] ?? null;
}

/** Toạ độ góp thì chờ quản trị duyệt, vì sai là người khác đi lạc. */
export async function suggestLocation(
  placeId: string,
  lat: number,
  lng: number,
  accuracy: number,
): Promise<SuggestionResult> {
  const t = await getT();
  if (!connected) return { ok: false, message: t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận góp ý.") };
  if (!isNearThangBinh(lat, lng)) return { ok: false, message: t("Vị trí này nằm ngoài vùng Thăng Bình.") };
  if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > MAX_ACCURACY_M) {
    return { ok: false, message: t("Định vị chưa đủ chính xác. Hãy ra chỗ trống rồi thử lại.") };
  }
  if (limited("suggest:" + (await clientIp()), LOCATIONS_PER_HOUR, 60 * 60_000)) {
    return { ok: false, message: t("Bạn gửi quá nhiều góp ý. Vui lòng thử lại sau ít phút.") };
  }
  try {
    const place = await findPlace(placeId);
    if (!place) return { ok: false, message: t("Địa điểm không hợp lệ.") };
    await sql(
      "insert into thangbinh.place_suggestions(place_id,kind,lat,lng,accuracy) values($1,'location',$2,$3,$4)",
      [placeId, lat, lng, Math.round(accuracy)],
    );
    after(() => notify("📌 Góp vị trí chờ duyệt\n" + place.name));
  } catch {
    return { ok: false, message: t("Kết nối bị gián đoạn. Vui lòng thử lại.") };
  }
  return { ok: true, message: t("Cảm ơn bạn. Góp ý sẽ hiện sau khi được duyệt.") };
}

/** Ảnh vào thẳng bộ ảnh của địa điểm; quản trị gỡ được ở trang Góp vị trí, ảnh. */
export async function suggestPhoto(placeId: string, image: string, author: string): Promise<SuggestionResult> {
  const t = await getT();
  if (!connected) return { ok: false, message: t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận góp ý.") };
  const root = "https://res.cloudinary.com/" + process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME + "/image/upload/";
  if (!image.startsWith(root) || image.length > 500) return { ok: false, message: t("Ảnh tải lên chưa hợp lệ.") };
  if (limited("photo:" + (await clientIp()), PHOTOS_PER_HOUR, 60 * 60_000)) {
    return { ok: false, message: t("Bạn gửi quá nhiều góp ý. Vui lòng thử lại sau ít phút.") };
  }
  try {
    const place = await findPlace(placeId);
    if (!place) return { ok: false, message: t("Địa điểm không hợp lệ.") };
    // Một câu lệnh: thêm ảnh, ghi lại lượt góp và dòng ghi nguồn trong thư viện ảnh.
    const added = await sql(
      `with placed as (
         update thangbinh.places set images=array_append(images,$2)
         where id=$1 and cardinality(images)<$4 and not ($2=any(images)) returning id, name),
       logged as (
         insert into thangbinh.place_suggestions(place_id,kind,image,author,status)
         select id,'photo',$2,$3::text,'approved' from placed returning id)
       insert into thangbinh.content(type,key,position,data)
       select 'image', 'gop-' || logged.id, (select coalesce(max(position),0)+1 from thangbinh.content where type='image'),
              jsonb_build_object('by', coalesce($3::text,$5::text), 'image', $2::text, 'description', placed.name)
       from placed, logged returning key`,
      [placeId, image, author.trim().slice(0, 80) || null, MAX_PLACE_IMAGES, PHOTO_CREDIT],
    );
    if (!added.rows.length) return { ok: false, message: t("Địa điểm này đã đủ ảnh.") };
    after(() => notify("📷 Ảnh mới đã lên trang\n" + place.name));
  } catch {
    return { ok: false, message: t("Kết nối bị gián đoạn. Vui lòng thử lại.") };
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return { ok: true, message: t("Đã thêm ảnh. Cảm ơn bạn.") };
}
