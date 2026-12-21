import { connected } from "./config";
import { sql, toPlace, PUBLIC_PLACE_COLUMNS } from "./db";
import type { Place } from "@/types/database";
import { cache } from "react";

export const listPlaces = cache(async (): Promise<Place[]> => {
  if (!connected) return [];
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS} from thangbinh.places where status='approved' order by created_at desc, id limit 2000`,
  );
  return r.rows.map(toPlace);
});
export const getPlace = cache(async (slug: string) => {
  if (!connected) return null;
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS} from thangbinh.places where slug=$1 and status='approved'`,
    [slug],
  );
  return r.rows[0] ? toPlace(r.rows[0]) : null;
});
