import "server-only";
import { sql } from "./db";

export type Reviewed = "board_posts" | "community_notes" | "producers";

export async function saveAiFlag(table: Reviewed, id: string, reason: string): Promise<void> {
  await sql(`update thangbinh.${table} set ai_flag=$2 where id=$1`, [id, reason]);
}
