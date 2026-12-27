// Nạp bản dịch tiếng Anh và ngày tổ chức lễ hội từ một thư mục JSON vào DB.
// Chỉ điền vào chỗ còn trống, không ghi đè bản đã sửa trong /admin (thêm --force để ghi đè).
// Dùng: node --env-file=.env.local scripts/import-english.mjs <thư-mục> [--force]
import pg from "pg";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [dir, flag] = process.argv.slice(2);
const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!dir || !raw) throw new Error("Thiếu thư mục dữ liệu hoặc DATABASE_URL.");
const u = new URL(raw);
u.searchParams.delete("pgbouncer");
const c = new pg.Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
const read = (name) => (existsSync(join(dir, name)) ? JSON.parse(readFileSync(join(dir, name), "utf8")) : {});

await c.connect();
try {
  await c.query("begin");
  for (const [table, key] of [
    ["places", "slug"],
    ["festivals", "slug"],
    ["guides", "key"],
    ["offices", "key"],
  ]) {
    let n = 0;
    for (const [id, en] of Object.entries(read(`${table}.en.json`))) {
      const r = await c.query(
        `update thangbinh.${table} set i18n=$2 where ${key}=$1${flag === "--force" ? "" : " and not (i18n ? 'en')"}`,
        [id, JSON.stringify({ en })],
      );
      n += r.rowCount;
    }
    console.log(table, "đã nạp", n);
  }
  let n = 0;
  for (const [slug, e] of Object.entries(read("events.json"))) {
    const r = await c.query(
      `update thangbinh.festivals set event_calendar=$2,event_month=$3,event_day=$4,event_days=$5 where slug=$1${flag === "--force" ? "" : " and event_month is null"}`,
      [slug, e.calendar, e.month, e.day, e.days],
    );
    n += r.rowCount;
  }
  console.log("ngày lễ hội đã nạp", n);
  await c.query("commit");
} catch (error) {
  await c.query("rollback");
  throw error;
} finally {
  await c.end();
}
