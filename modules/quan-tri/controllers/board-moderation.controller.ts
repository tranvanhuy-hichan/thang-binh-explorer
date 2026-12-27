"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin } from "@/modules/quan-tri/auth/auth";
import { sql, isUUID, PUBLIC_TAG } from "@/shared/db/db";

const ACTIONS: Record<string, string> = {
  publish: "update thangbinh.board_posts set status='approved' where id=$1 and status='pending'",
  hide: "update thangbinh.board_posts set status='rejected' where id=$1 and status<>'rejected'",
  verify: "update thangbinh.board_posts set verified=true where id=$1 and kind='flood'",
};

function refresh() {
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
}

export async function moderatePost(action: string, id: string) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  if (!Object.hasOwn(ACTIONS, action) || !isUUID(id)) return "Yêu cầu không hợp lệ.";
  try {
    if (!(await sql(ACTIONS[action], [id])).rowCount) return "Tin đã được thay đổi. Vui lòng tải lại trang.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  refresh();
  return "";
}

export async function setStorm(isOn: boolean) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  try {
    await sql("delete from thangbinh.board_posts where kind='storm'");
    if (isOn) {
      await sql(
        "insert into thangbinh.board_posts(kind,body,status,expires_at) values('storm','Chế độ mùa bão đang bật','approved','infinity')",
      );
    }
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  refresh();
  return "";
}
