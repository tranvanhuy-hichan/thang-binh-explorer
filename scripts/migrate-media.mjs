// Chuyển các đường dẫn ảnh cũ trong dữ liệu địa điểm/lễ hội sang Cloudinary.
// Chạy: node --env-file=.env.local scripts/migrate-media.mjs
import { readFileSync } from "node:fs";
import pg from "pg";

const assets = JSON.parse(readFileSync(new URL("../lib/media-assets.json", import.meta.url), "utf8"));
const connection = new URL(process.env.DATABASE_URL);
connection.searchParams.delete("pgbouncer");
const db = new pg.Client({ connectionString: connection.toString(), ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 8000 });
const mapping = JSON.stringify(assets);

await db.connect();
try {
  await db.query("begin");
  for (const table of ["places", "festivals"]) {
    const unknown = await db.query(`
      select distinct src from thangbinh.${table}, unnest(images) src
      where src like '/images/%' and not ($1::jsonb ? src)`, [mapping]);
    if (unknown.rowCount) throw Error(`${table}: ${unknown.rowCount} đường dẫn ảnh chưa được chuyển.`);

    const result = await db.query(`
      update thangbinh.${table}
      set images = array(
        select coalesce($1::jsonb ->> src, src)
        from unnest(images) with ordinality as item(src, position)
        order by position
      )
      where exists (select 1 from unnest(images) src where $1::jsonb ? src)`, [mapping]);
    console.log(`${table}: ${result.rowCount} bản ghi đã chuyển đường dẫn ảnh.`);
  }
  await db.query("commit");
} catch (error) {
  await db.query("rollback");
  throw error;
} finally {
  await db.end();
}
