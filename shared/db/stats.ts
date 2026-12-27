import "server-only";
import { sql } from "./db";

export async function countEvent(kind: string, ref: string): Promise<void> {
  await sql(
    `insert into thangbinh.stats_daily(day,kind,ref,count) values((now() at time zone 'Asia/Ho_Chi_Minh')::date,$1,$2,1)
     on conflict(day,kind,ref) do update set count=thangbinh.stats_daily.count+1`,
    [kind, ref],
  );
}
