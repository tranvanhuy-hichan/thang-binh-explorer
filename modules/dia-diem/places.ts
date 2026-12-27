import { connected } from "@/shared/db/config";
import { publicRows, toPlace, LIST_PLACE_COLUMNS, PUBLIC_PLACE_COLUMNS } from "@/shared/db/db";
import type { Place } from "@/shared/types/database";
import { cache } from "react";
import { getLocale } from "@/shared/i18n/server";
import { localize, PLACE_I18N } from "@/shared/content/localize";

/** Danh sách địa điểm. description, contributor_note và sources để trống; cần đủ thì dùng getPlace. */
export const listPlaces = cache(async (): Promise<Place[]> => {
  if (!connected) return [];
  const rows = await publicRows(
    `select ${LIST_PLACE_COLUMNS},i18n #- '{en,description}' #- '{en,contributor_note}' as i18n from thangbinh.places where status='approved' order by created_at desc, id limit 2000`,
  );
  const locale = await getLocale();
  return rows.map((row) => localize<Place>(toPlace(row), locale, PLACE_I18N));
});
export const getPlace = cache(async (slug: string) => {
  if (!connected) return null;
  const [row] = await publicRows(
    `select ${PUBLIC_PLACE_COLUMNS},i18n from thangbinh.places where slug=$1 and status='approved'`,
    [slug],
  );
  return row ? localize<Place>(toPlace(row), await getLocale(), PLACE_I18N) : null;
});
