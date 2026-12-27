// Chạy các file db/migrations/*.sql theo thứ tự (idempotent). Dùng: node --env-file=.env.local scripts/migrate.mjs
import pg from "pg";
import { readdirSync, readFileSync } from "node:fs";
const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!raw) throw new Error("Thiếu DIRECT_URL hoặc DATABASE_URL.");
const u = new URL(raw);
u.searchParams.delete("pgbouncer");
const c = new pg.Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  const dir = new URL("../db/migrations/", import.meta.url);
  for (const f of readdirSync(dir)
    .filter((x) => x.endsWith(".sql"))
    .sort()) {
    await c.query(readFileSync(new URL(f, dir), "utf8"));
    console.log("đã chạy", f);
  }
} finally {
  await c.end();
}
