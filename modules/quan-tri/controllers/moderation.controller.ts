"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/modules/quan-tri/auth/auth";
import { sql, isUUID, PUBLIC_TAG } from "@/shared/db/db";

const ACTIONS: Record<string, string> = {
  approve: "update thangbinh.places set status='approved', approved_at=now() where id=$1 and status='pending'",
  reject: "update thangbinh.places set status='rejected', approved_at=null where id=$1 and status='pending'",
  approve_producer: "update thangbinh.producers set status='approved' where id=$1 and status='pending'",
  reject_producer: "update thangbinh.producers set status='rejected' where id=$1 and status='pending'",
  resolved: "update thangbinh.reports set status='resolved' where id=$1 and status='open'",
  dismissed: "update thangbinh.reports set status='dismissed' where id=$1 and status='open'",
  publish_note: "update thangbinh.community_notes set status='approved' where id=$1 and status='pending'",
  reject_note: "update thangbinh.community_notes set status='rejected' where id=$1 and status='pending'",
  hide_note: "update thangbinh.community_notes set status='rejected' where id=$1 and status='approved'",
};

/** Duyệt nhanh từ danh sách. Trả về chuỗi rỗng nếu thành công. */
export async function moderate(action: string, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  const query = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : undefined;
  if (!query || !isUUID(id)) return "Yêu cầu không hợp lệ.";
  try {
    if (!(await sql(query, [id])).rowCount) return "Bản ghi đã được thay đổi. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return "";
}
