"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { connected } from "@/shared/db/config";
import { PUBLIC_TAG } from "@/shared/db/db";
import { getT } from "@/shared/i18n/server";
import { notify } from "@/shared/lib/notify";
import { clientIp, limited } from "@/shared/lib/rate";
import { isUploadedImage } from "@/shared/lib/upload-url";
import { addPlacePhoto, findPlaceName, insertLocationSuggestion } from "./queries";
import { MAX_ACCURACY_M, MAX_PLACE_IMAGES, isNearThangBinh } from "./suggestions";

export type SuggestionResult = { ok: boolean; message: string };

const LOCATIONS_PER_HOUR = 10;
const PHOTOS_PER_HOUR = 5;
const PHOTO_CREDIT = "Người con Thăng Bình";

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
    const placeName = await findPlaceName(placeId);
    if (!placeName) return { ok: false, message: t("Địa điểm không hợp lệ.") };
    await insertLocationSuggestion(placeId, lat, lng, Math.round(accuracy));
    after(() => notify("📌 Góp vị trí chờ duyệt\n" + placeName));
  } catch {
    return { ok: false, message: t("Kết nối bị gián đoạn. Vui lòng thử lại.") };
  }
  return { ok: true, message: t("Cảm ơn bạn. Góp ý sẽ hiện sau khi được duyệt.") };
}

/** Ảnh vào thẳng bộ ảnh của địa điểm; quản trị gỡ được ở trang Góp vị trí, ảnh. */
export async function suggestPhoto(placeId: string, image: string, author: string): Promise<SuggestionResult> {
  const t = await getT();
  if (!connected) return { ok: false, message: t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận góp ý.") };
  if (!isUploadedImage(image) || image.length > 500) return { ok: false, message: t("Ảnh tải lên chưa hợp lệ.") };
  if (limited("photo:" + (await clientIp()), PHOTOS_PER_HOUR, 60 * 60_000)) {
    return { ok: false, message: t("Bạn gửi quá nhiều góp ý. Vui lòng thử lại sau ít phút.") };
  }
  try {
    const placeName = await findPlaceName(placeId);
    if (!placeName) return { ok: false, message: t("Địa điểm không hợp lệ.") };
    const credit = author.trim().slice(0, 80) || null;
    const isAdded = await addPlacePhoto(placeId, image, credit, MAX_PLACE_IMAGES, PHOTO_CREDIT);
    if (!isAdded) return { ok: false, message: t("Địa điểm này đã đủ ảnh.") };
    after(() => notify("📷 Ảnh mới đã lên trang\n" + placeName));
  } catch {
    return { ok: false, message: t("Kết nối bị gián đoạn. Vui lòng thử lại.") };
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return { ok: true, message: t("Đã thêm ảnh. Cảm ơn bạn.") };
}
