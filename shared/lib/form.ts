/** Phần dùng chung của mọi server action nhận biểu mẫu. */
export type ActionResult = { ok: boolean; message: string };

export const HOUR_MS = 60 * 60 * 1000;

export const SUCCESS: ActionResult = { ok: true, message: "" };

export function failure(message: string): ActionResult {
  return { ok: false, message };
}

export function readText(form: FormData, key: string): string {
  return String(form.get(key) || "").trim();
}

/** Ô website_url được giấu khỏi người dùng, chỉ máy gửi rác mới điền. */
export function isSpamBot(form: FormData): boolean {
  return readText(form, "website_url") !== "";
}

export function hasLink(text: string): boolean {
  return /https?:|www\./i.test(text);
}
