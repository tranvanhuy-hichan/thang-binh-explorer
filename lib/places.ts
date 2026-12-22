import { connected } from "./config";
import { sql, toPlace, PUBLIC_PLACE_COLUMNS } from "./db";
import type { Place } from "@/types/database";
import { cache } from "react";
import { getLocale } from "./i18n/server";
import { localize, PLACE_I18N } from "./localize";

export const listPlaces = cache(async (): Promise<Place[]> => {
  if (!connected) return [];
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS},i18n from thangbinh.places where status='approved' order by created_at desc, id limit 2000`,
  );
  const locale = await getLocale();
  return r.rows.map((row) => localize<Place>(toPlace(row), locale, PLACE_I18N));
});
export const getPlace = cache(async (slug: string) => {
  if (!connected) return null;
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS},i18n from thangbinh.places where slug=$1 and status='approved'`,
    [slug],
  );
  return r.rows[0] ? localize<Place>(toPlace(r.rows[0]), await getLocale(), PLACE_I18N) : null;
});
