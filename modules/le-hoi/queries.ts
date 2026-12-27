import { cache } from "react";
import { connected } from "@/shared/db/config";
import { publicRows, iso } from "@/shared/db/db";
import type { Festival } from "@/shared/types/database";
import type { Locale } from "@/shared/i18n";
import { getLocale } from "@/shared/i18n/server";
import { localize, FESTIVAL_I18N } from "@/shared/content/localize";
const cols =
  "id,slug,name,summary,description,when_text,location_text,commune_new,commune_old,lat,lng,heritage,images,sources,status,created_at,event_calendar,event_month,event_day,event_days,event_every,event_base_year,short_when,image_position,i18n";
const map = (r: Festival & { created_at: Date | string }, locale: Locale): Festival =>
  localize<Festival>({ ...r, created_at: iso(r.created_at)! }, locale, FESTIVAL_I18N);
export const listFestivals = cache(async (): Promise<Festival[]> => {
  if (!connected) return [];
  const rows = await publicRows(
    `select ${cols} from thangbinh.festivals where status='approved' order by created_at, name`,
  );
  const locale = await getLocale();
  return rows.map((row) => map(row, locale));
});
export const getFestival = cache(async (slug: string) => {
  if (!connected) return null;
  const [row] = await publicRows(`select ${cols} from thangbinh.festivals where slug=$1 and status='approved'`, [slug]);
  return row ? map(row, await getLocale()) : null;
});
