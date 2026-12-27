import { en } from "./dict";

export type Locale = "vi" | "en";
export const LANG_COOKIE = "tb-lang";
export const toLocale = (v: unknown): Locale => (v === "en" ? "en" : "vi");

/** Khóa dịch chính là câu tiếng Việt. Thiếu bản dịch thì hiện tiếng Việt. Biến viết dạng {ten}. */
export function translate(locale: Locale, text: string, vars?: Record<string, string | number>) {
  const out = locale === "en" ? (en[text] ?? text) : text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : out;
}
export type T = (text: string, vars?: Record<string, string | number>) => string;
