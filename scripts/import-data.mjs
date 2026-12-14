// Nhập dữ liệu địa điểm và lễ hội có nguồn. Chạy lại được nhiều lần (cập nhật theo slug hoặc tên).
// Dùng: node --env-file=.env.local scripts/import-data.mjs
import pg from "pg";
import { readFileSync } from "node:fs";
const raw = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!raw) throw new Error("Thiếu DIRECT_URL hoặc DATABASE_URL.");
const u = new URL(raw);
u.searchParams.delete("pgbouncer");
const read = (f) => JSON.parse(readFileSync(new URL("../db/data/" + f, import.meta.url), "utf8"));
const { places, hide } = read("places.json");
const festivals = read("festivals.json");
const c = new pg.Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  await c.query("begin");
  for (const p of places) {
    const isNew = p.match.startsWith("NEW:");
    const found = isNew
      ? await c.query("select id from thangbinh.places where name=$1", [p.name])
      : await c.query("select id from thangbinh.places where slug=$1", [p.match]);
    const vals = [p.name, p.category, p.short_description, p.description, p.address_new, p.commune_new, p.commune_old ?? null, p.lat, p.lng, p.price_range ?? null, p.opening_hours ?? null, p.images, "Thăng Bình Explorer", p.contributor_note ?? null, JSON.stringify(p.sources ?? []), p.location_precision ?? "exact"];
    if (found.rows[0]) {
      await c.query(
        `update thangbinh.places set name=$1,category=$2,short_description=$3,description=$4,address_new=$5,commune_new=$6,commune_old=$7,lat=$8,lng=$9,price_range=$10,opening_hours=$11,images=$12,contributor_name=$13,contributor_note=$14,sources=$15::jsonb,location_precision=$16,status='approved',admin_note=null,created_at=now(),approved_at=now() where id=$17`,
        [...vals, found.rows[0].id],
      );
      console.log("cập nhật:", p.name);
    } else {
      await c.query(
        `insert into thangbinh.places(name,category,short_description,description,address_new,commune_new,commune_old,lat,lng,price_range,opening_hours,images,contributor_name,contributor_note,sources,location_precision,status,approved_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,'approved',now())`,
        vals,
      );
      console.log("thêm mới:", p.name);
    }
  }
  const h = await c.query(
    `update thangbinh.places set status='pending',approved_at=null,admin_note='Dữ liệu mẫu chưa có nguồn xác nhận, đã ẩn khỏi trang công khai.' where slug=any($1) and status='approved'`,
    [hide],
  );
  console.log("đã ẩn", h.rowCount, "địa điểm mẫu chưa có nguồn");
  for (const f of festivals) {
    await c.query(
      `insert into thangbinh.festivals(slug,name,summary,description,when_text,location_text,commune_new,commune_old,lat,lng,heritage,images,sources,status)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,'approved')
       on conflict(slug) do update set name=excluded.name,summary=excluded.summary,description=excluded.description,when_text=excluded.when_text,location_text=excluded.location_text,commune_new=excluded.commune_new,commune_old=excluded.commune_old,lat=excluded.lat,lng=excluded.lng,heritage=excluded.heritage,images=excluded.images,sources=excluded.sources,status='approved'`,
      [f.slug, f.name, f.summary, f.description, f.when_text, f.location_text, f.commune_new ?? null, f.commune_old ?? null, f.lat ?? null, f.lng ?? null, f.heritage ?? null, f.images ?? [], JSON.stringify(f.sources ?? [])],
    );
    console.log("lễ hội:", f.name);
  }
  await c.query("commit");
  const t = await c.query("select status,count(*)::int n from thangbinh.places group by 1 order by 1");
  console.log("địa điểm theo trạng thái:", t.rows.map((r) => r.status + "=" + r.n).join(", "));
  const fs = await c.query("select count(*)::int n from thangbinh.festivals");
  console.log("lễ hội:", fs.rows[0].n);
} catch (e) {
  await c.query("rollback");
  throw e;
} finally {
  await c.end();
}
