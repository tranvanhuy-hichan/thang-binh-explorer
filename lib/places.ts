import { connected } from "./config";
import { sql, toPlace, PUBLIC_PLACE_COLUMNS } from "./db";
import type { Place } from "@/types/database";
import { cache } from "react";
import seed from "./seed.json";
import data from "@/db/data/places.json";
const guides = data.places;
import { slugify } from "./geo";

const offline: Place[] = guides.map((g, i) => {
  const old = seed.find((p) => p.slug === g.match);
  return {
    ...g,
    slug: old?.slug || slugify(g.name),
    id: old?.id || "guide-" + i,
    category: g.category as Place["category"],
    location_precision: g.location_precision as Place["location_precision"],
    status: "approved",
    contributor_name: "Thăng Bình Explorer",
    admin_note: null,
    created_at: old?.created_at || "2025-07-01T00:00:00Z",
    approved_at: old?.approved_at || null,
    contributor_note: g.contributor_note ?? null,
    opening_hours: g.opening_hours ?? null,
    price_range: g.price_range ?? null,
    commune_old: g.commune_old ?? null,
  };
});

export const listPlaces = cache(async (): Promise<Place[]> => {
  if (!connected) return offline;
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS} from thangbinh.places where status='approved' order by created_at desc, id limit 2000`,
  );
  return r.rows.map(toPlace);
});
export const getPlace = cache(async (slug: string) => {
  if (!connected) return offline.find((p) => p.slug === slug);
  const r = await sql(
    `select ${PUBLIC_PLACE_COLUMNS} from thangbinh.places where slug=$1 and status='approved'`,
    [slug],
  );
  return r.rows[0] ? toPlace(r.rows[0]) : null;
});
