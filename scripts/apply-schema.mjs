// Áp dụng db/schema.sql lên cơ sở dữ liệu. Chạy: node --env-file=.env.local scripts/apply-schema.mjs
import pg from "pg";
import { readFileSync } from "node:fs";
const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!raw) throw new Error("Thiếu DIRECT_URL hoặc DATABASE_URL.");
const u = new URL(raw);
u.searchParams.delete("pgbouncer");
const c = new pg.Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  const exists = (await c.query("select to_regclass('thangbinh.places') as t")).rows[0].t;
  if (exists) {
    console.log("Schema thangbinh đã có bảng places, bỏ qua (không ghi đè).");
  } else {
    await c.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
    console.log("Đã tạo schema thangbinh.");
  }
  for (const t of ["places", "reports", "community_notes"]) {
    const r = await c.query(`select count(*)::int n from thangbinh.${t}`);
    console.log(`thangbinh.${t}: ${r.rows[0].n} dòng`);
  }
} finally {
  await c.end();
}
