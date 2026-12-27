import "server-only";
import { publicRows, sql } from "@/shared/db/db";
import type { Outage } from "./outage-format";

export async function saveOutages(events: Outage[]): Promise<void> {
  await sql(
    "insert into thangbinh.outage_sync(id,events) values(1,$1) on conflict (id) do update set events=excluded.events, fetched_at=now()",
    [JSON.stringify(events)],
  );
}

export async function readOutages() {
  const rows = await publicRows<{ events: Outage[]; fetched_at: string }>(
    "select events,fetched_at from thangbinh.outage_sync where id=1",
  ).catch(() => []);
  return rows[0];
}
