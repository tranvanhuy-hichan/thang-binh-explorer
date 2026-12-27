import "server-only";
import { cache } from "react";
import { publicRows } from "@/shared/db/db";
import { connected } from "@/shared/db/config";
import { getLocale } from "@/shared/i18n/server";
import { localize, GUIDE_I18N, OFFICE_I18N } from "@/shared/content/localize";

export type Guide = {
  slug: string;
  name: string;
  area: string;
  old: string;
  cat: string;
  image?: string;
  intro: string;
  body: string;
  links: { url: string; label: string }[];
};
type OfficeRow = {
  code: string;
  title: string;
  about: string;
  name: string;
  old: string;
  address: string;
  phone?: string;
  via?: string;
  label: string;
  source: string;
};

export type Summary = Omit<Guide, "body" | "links">;
export type Office = OfficeRow & { lat?: number; lng?: number };

export const listSummaries = cache(async (): Promise<Summary[]> => {
  if (!connected) return [];
  const result = await publicRows<{ summary: Summary; i18n: unknown }>(
    "select data - 'body' - 'links' as summary, i18n from thangbinh.guides order by position,key",
  );
  const locale = await getLocale();
  return result.map((r) => {
    const out = localize<Summary>({ ...r.summary, i18n: r.i18n }, locale, GUIDE_I18N) as Partial<Guide>;
    delete out.body;
    delete out.links;
    return out as Summary;
  });
});
export const getGuide = cache(async (slug: string) => {
  if (!connected) return undefined;
  const result = await publicRows<{ data: Guide; i18n: unknown }>(
    "select data, i18n from thangbinh.guides where key=$1",
    [slug],
  );
  const row = result[0];
  return row && localize<Guide>({ ...row.data, i18n: row.i18n }, await getLocale(), GUIDE_I18N);
});
export async function listOffices() {
  if (!connected) return [];
  const result = await publicRows<{ data: Office; i18n: unknown }>(
    "select data, i18n from thangbinh.offices order by position,key",
  );
  const locale = await getLocale();
  return result.map((r) => localize<Office>({ ...r.data, i18n: r.i18n }, locale, OFFICE_I18N));
}
