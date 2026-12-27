"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "./auth";
import { isUUID, PUBLIC_TAG } from "@/shared/db/db";
import { isKnownBoardModeration, replaceStormMode, runBoardModeration } from "./queries";

function refresh() {
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
}

export async function moderatePost(action: string, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  if (!isKnownBoardModeration(action) || !isUUID(id)) return "Yêu cầu không hợp lệ.";
  try {
    if (!(await runBoardModeration(action, id))) return "Tin đã được thay đổi. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  refresh();
  return "";
}

export async function setStorm(isOn: boolean) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  try {
    await replaceStormMode(isOn);
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  refresh();
  return "";
}
