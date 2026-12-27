"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_TAG } from "@/shared/db/db";
import { isAdmin } from "./auth";
import { Invalid } from "./clean";
import { load, removeRecord } from "./resource-queries";
import { saveRecord } from "./resource-service";
import { findResource } from "./resources";
import type { Values } from "./types";

export type SaveResult = { error?: string; ok?: string; id?: string };

const DUPLICATE_KEY = "23505";

function refresh() {
  revalidateTag(PUBLIC_TAG);
  revalidatePath("/", "layout");
}

/** Lưu (id có giá trị) hoặc thêm mới (id rỗng) một mục của bất kỳ loại nội dung nào. */
export async function saveResource(slug: string, id: string, values: { vi: Values; en: Values }): Promise<SaveResult> {
  if (!(await isAdmin())) return { error: "Phiên quản trị đã hết hạn. Hãy đăng nhập lại." };
  const resource = await findResource(slug);
  if (!resource || (!id && resource.noCreate)) return { error: "Yêu cầu không hợp lệ." };
  const current = id ? (await load(resource, id))[0] : undefined;
  if (id && !current) return { error: "Mục này không còn tồn tại." };

  let created: string;
  try {
    created = await saveRecord(resource, id, current, values);
  } catch (error) {
    if (error instanceof Invalid) return { error: error.message };
    console.error("saveResource", slug, error instanceof Error ? error.message : error);
    if ((error as { code?: string }).code === DUPLICATE_KEY) return { error: "Đã có mục trùng số điện thoại hoặc mã." };
    return { error: "Không lưu được. Kiểm tra dữ liệu và kết nối." };
  }
  refresh();
  return { ok: "Đã lưu.", id: created || undefined };
}

export async function deleteResource(slug: string, id: string): Promise<void> {
  if (!(await isAdmin())) throw new Error("Phiên quản trị đã hết hạn.");
  const resource = await findResource(slug);
  if (!resource || resource.noDelete || !id) return;
  await removeRecord(resource.store, id);
  refresh();
}
