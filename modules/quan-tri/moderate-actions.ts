"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "./auth";
import { isUUID, PUBLIC_TAG } from "@/shared/db/db";
import { isKnownModeration, runModeration } from "./queries";

/** Duyệt nhanh từ danh sách. Trả về chuỗi rỗng nếu thành công. */
export async function moderate(action: string, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  if (!isKnownModeration(action) || !isUUID(id)) return "Yêu cầu không hợp lệ.";
  try {
    if (!(await runModeration(action, id))) return "Bản ghi đã được thay đổi. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return "";
}
