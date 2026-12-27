"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "./auth";
import { PUBLIC_TAG, isUUID } from "@/shared/db/db";
import { isKnownSuggestionModeration, runSuggestionModeration } from "./queries";

export type SuggestionAction = "approve" | "reject" | "remove";

export async function moderateSuggestion(action: SuggestionAction, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  if (!isUUID(id) || !isKnownSuggestionModeration(action)) return "Yêu cầu không hợp lệ.";
  try {
    if (!(await runSuggestionModeration(action, id))) return "Góp ý đã được xử lý. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
  return "";
}
