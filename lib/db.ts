import "server-only";
import { Pool, type QueryResultRow } from "pg";
import type { Place } from "@/types/database";

const g = globalThis as unknown as { __tbPool?: Pool };
function pool() {
  if (!g.__tbPool) {
    const u = new URL(process.env.DATABASE_URL!);
    u.searchParams.delete("pgbouncer");
    g.__tbPool = new Pool({
      connectionString: u.toString(),
      max: 4,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      ssl: { rejectUnauthorized: false },
    });
    g.__tbPool.on("error", () => {});
  }
  return g.__tbPool;
}
/** Luôn truyền giá trị qua params ($1, $2…), không nối chuỗi. Bảng nằm trong schema thangbinh. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function sql<T extends QueryResultRow = any>(
  text: string,
  params: unknown[] = [],
) {
  return pool().query<T>(text, params);
}
export const isUUID = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const iso = (d: Date | string | null) =>
  d === null ? null : new Date(d).toISOString();
export const PUBLIC_PLACE_COLUMNS =
  "id,slug,name,category,short_description,description,commune_new,commune_old,address_new,lat,lng,price_range,opening_hours,images,contributor_name,contributor_note,status,created_at,approved_at,sources,location_precision,featured";
type PlaceRow = Omit<Place, "created_at" | "approved_at" | "admin_note"> & {
  created_at: Date;
  approved_at: Date | null;
  admin_note?: string | null;
};
export const toPlace = (r: PlaceRow): Place => ({
  ...r,
  admin_note: r.admin_note ?? null,
  created_at: iso(r.created_at)!,
  approved_at: iso(r.approved_at),
});
