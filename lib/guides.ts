import "server-only";
import { cache } from "react";
import { sql } from "./db";
import { connected } from "./config";
import guides from "@/db/data/guides.json";
import offices from "@/db/data/offices.json";

type Guide = (typeof guides)[number];
export type Summary = Omit<Guide, "body" | "links">;
export type Office = (typeof offices)[number] & { lat?: number; lng?: number };

export const listSummaries = cache(async (): Promise<Summary[]> => {
  if (!connected) return guides.map(({ body, links, ...summary }) => summary);
  const result = await sql<{ summary: Summary }>(
    "select data - 'body' - 'links' as summary from thangbinh.guides order by position,key",
  );
  return result.rows.map((r) => r.summary);
});
export const getGuide = cache(async (slug: string) => {
  if (!connected) return guides.find((g) => g.slug === slug);
  const result = await sql<{ data: Guide }>(
    "select data from thangbinh.guides where key=$1",
    [slug],
  );
  return result.rows[0]?.data;
});
export async function listOffices() {
  if (!connected) return offices;
  const result = await sql<{ data: Office }>(
    "select data from thangbinh.offices order by position,key",
  );
  return result.rows.map((r) => r.data);
}
