import { cache } from "react";
import seed from "@/db/data/festivals.json";
import { connected } from "./config";
import { sql, iso } from "./db";
import type { Festival } from "@/types/database";
const cols =
  "id,slug,name,summary,description,when_text,location_text,commune_new,commune_old,lat,lng,heritage,images,sources,status,created_at";
const map = (r: Festival & { created_at: Date | string }): Festival => ({ ...r, created_at: iso(r.created_at)! });
const fallback = (seed as unknown as Omit<Festival, "id" | "status" | "created_at">[]).map((f) => ({
  ...f,
  id: f.slug,
  status: "approved" as const,
  created_at: "2026-01-01T00:00:00Z",
  commune_new: f.commune_new ?? null,
  commune_old: f.commune_old ?? null,
  lat: f.lat ?? null,
  lng: f.lng ?? null,
  heritage: f.heritage ?? null,
}));
export const listFestivals = cache(async (): Promise<Festival[]> => {
  if (!connected) return fallback;
  const r = await sql(`select ${cols} from thangbinh.festivals where status='approved' order by created_at, name`);
  return r.rows.map(map);
});
export const getFestival = cache(async (slug: string) => {
  if (!connected) return fallback.find((f) => f.slug === slug) ?? null;
  const r = await sql(`select ${cols} from thangbinh.festivals where slug=$1 and status='approved'`, [slug]);
  return r.rows[0] ? map(r.rows[0]) : null;
});
