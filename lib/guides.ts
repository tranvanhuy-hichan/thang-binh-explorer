import "server-only";
import { cache } from "react";
import { sql } from "./db";
import { connected } from "./config";

export type Guide = {
  slug: string; name: string; area: string; old: string; cat: string; photo?: boolean;
  intro: string; body: string; links: { url: string; label: string }[];
};
type OfficeRow = {
  code: string; title: string; about: string; name: string; old: string; address: string;
  phone?: string; via?: string; label: string; source: string;
};

export type Summary = Omit<Guide, "body" | "links">;
export type Office = OfficeRow & { lat?: number; lng?: number };

export const listSummaries = cache(async (): Promise<Summary[]> => {
  if (!connected) return [];
  const result = await sql<{ summary: Summary }>(
    "select data - 'body' - 'links' as summary from thangbinh.guides order by position,key",
  );
  return result.rows.map((r) => r.summary);
});
export const getGuide = cache(async (slug: string) => {
  if (!connected) return undefined;
  const result = await sql<{ data: Guide }>(
    "select data from thangbinh.guides where key=$1",
    [slug],
  );
  return result.rows[0]?.data;
});
export async function listOffices() {
  if (!connected) return [];
  const result = await sql<{ data: Office }>(
    "select data from thangbinh.offices order by position,key",
  );
  return result.rows.map((r) => r.data);
}
