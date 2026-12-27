"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/modules/quan-tri/auth/auth";
import { PUBLIC_TAG, isUUID, sql } from "@/shared/db/db";

export type SuggestionAction = "approve" | "reject" | "remove";

/* Đổi địa điểm và đánh dấu góp ý trong cùng một câu lệnh để không bị nửa chừng. */
const ACTIONS: Record<SuggestionAction, string> = {
  approve: `with done as (update thangbinh.place_suggestions set status='approved' where id=$1 and kind='location' and status='pending' returning place_id, lat, lng)
    update thangbinh.places p set lat=done.lat, lng=done.lng, location_precision='exact' from done where p.id=done.place_id returning p.id`,
  reject: `update thangbinh.place_suggestions set status='rejected' where id=$1 and kind='location' and status='pending' returning id`,
  // Gỡ ảnh người xem đã gửi: bỏ khỏi địa điểm và khỏi thư viện ảnh.
  remove: `with done as (update thangbinh.place_suggestions set status='rejected' where id=$1 and kind='photo' and status='approved' returning place_id, image),
    credit as (delete from thangbinh.content where type='image' and key='gop-' || $1::text)
    update thangbinh.places p set images=array_remove(p.images, done.image) from done where p.id=done.place_id returning p.id`,
};

export async function moderateSuggestion(action: SuggestionAction, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  if (!isUUID(id) || !Object.hasOwn(ACTIONS, action)) return "Yêu cầu không hợp lệ.";
  try {
    const { rows } = await sql(ACTIONS[action], [id]);
    if (!rows.length) return "Góp ý đã được xử lý. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return "";
}
