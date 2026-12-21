import { cache } from "react";
import { connected } from "./config";
import { sql, iso } from "./db";
import type { Festival } from "@/types/database";
const cols =
  "id,slug,name,summary,description,when_text,location_text,commune_new,commune_old,lat,lng,heritage,images,sources,status,created_at";
const map = (r: Festival & { created_at: Date | string }): Festival => ({ ...r, created_at: iso(r.created_at)! });
export const listFestivals = cache(async (): Promise<Festival[]> => {
  if (!connected) return [];
  const r = await sql(`select ${cols} from thangbinh.festivals where status='approved' order by created_at, name`);
  return r.rows.map(map);
});
export const getFestival = cache(async (slug: string) => {
  if (!connected) return null;
  const r = await sql(`select ${cols} from thangbinh.festivals where slug=$1 and status='approved'`, [slug]);
  return r.rows[0] ? map(r.rows[0]) : null;
});
