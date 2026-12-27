import { translate, type Locale } from "@/shared/i18n";

export function ago(iso: string, locale: Locale = "vi", now = Date.now()) {
  const d = Math.floor((now - new Date(iso).getTime()) / 864e5);
  if (!Number.isFinite(d) || d <= 0) return translate(locale, "hôm nay");
  if (d === 1) return translate(locale, "hôm qua");
  const [text, n] =
    d < 7
      ? ["{n} ngày trước", d]
      : d < 30
        ? ["{n} tuần trước", d / 7]
        : d < 365
          ? ["{n} tháng trước", d / 30]
          : ["{n} năm trước", d / 365];
  return translate(locale, text as string, { n: Math.floor(n as number) });
}
export const dateVN = (iso: string, locale: Locale = "vi") =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    dateStyle: "medium",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
