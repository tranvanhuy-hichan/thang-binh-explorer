import type { Locale } from "@/shared/i18n";

/** Chép đè các trường được phép bằng bản dịch (nếu có) rồi bỏ cột i18n khỏi kết quả. */
export function localize<T extends object>(row: T & { i18n?: unknown }, locale: Locale, fields: readonly string[]): T {
  const { i18n, ...base } = row;
  const patch = locale === "en" ? (i18n as { en?: Record<string, unknown> } | undefined)?.en : undefined;
  if (!patch) return base as T;
  const out = base as Record<string, unknown>;
  for (const f of fields) if (patch[f]) out[f] = patch[f];
  return out as T;
}
export const PLACE_I18N = [
  "name",
  "short_description",
  "description",
  "opening_hours",
  "price_range",
  "address_new",
  "contributor_note",
] as const;
export const FESTIVAL_I18N = [
  "name",
  "summary",
  "description",
  "when_text",
  "location_text",
  "heritage",
  "short_when",
] as const;
export const GUIDE_I18N = ["name", "old", "intro", "body", "links"] as const;
export const OFFICE_I18N = ["title", "about", "name", "old", "address", "label", "via"] as const;
