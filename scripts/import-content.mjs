import pg from "pg";
import { readFileSync } from "node:fs";
const media = JSON.parse(readFileSync(new URL("../lib/media-assets.json", import.meta.url), "utf8"));
const data = (name) =>
  JSON.parse(
    readFileSync(
      new URL("../db/data/" + name + ".json", import.meta.url),
      "utf8",
    ),
  );
const url = new URL(process.env.DATABASE_URL);
url.searchParams.delete("pgbouncer");
const db = new pg.Client({
  connectionString: url.href,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 8000,
});
const originalCopy = new Set([
  "018810f347cd28a0b061ec67962a5470",
  "5ff30f9db47fca1f2e7e80141009ec09",
  "f2f6b386d5995cb1e4bd53f719ce71fe",
  "2842673dd72db8b90b68bbd9f9c124b9",
  "3ea9c42e9c3410b83a81ad5b5d6ef9e6",
  "75a76cf0a7bbadc6332ae87433c4b61c",
  "1339a9212b6a053a79b4055f1fee38c1",
  "9d6dd94a2eccfbd6d9607688485a8999",
  "dfae3ecaa29af50913d60798b6caeb29",
  "71bf47ca4cfdf986fe9b2b5163af1499",
  "6597e96d361b90cd0fc49a8dd6573eb8",
  "d462e619af4c20c4bf9bfd98006981ee",
]);
try {
  await db.connect();
  await db.query("begin");
  for (const table of ["guides", "offices"]) {
    await db.query(
      `create table if not exists thangbinh.${table}(key text primary key, position integer not null, data jsonb not null check(jsonb_typeof(data)='object'))`,
    );
    const rows = data(table).map((item, position) => ({
      key: item.slug ?? item.name + "-" + item.code,
      position,
      data: item,
    }));
    const r = await db.query(
      `insert into thangbinh.${table} select * from jsonb_to_recordset($1) as x(key text,position int,data jsonb) on conflict(key) do nothing`,
      [JSON.stringify(rows)],
    );
    console.log(
      table,
      "added",
      r.rowCount,
      "total",
      (await db.query("select count(*) from thangbinh." + table)).rows[0].count,
    );
  }
  const places = await db.query(
    "select id,slug,name,md5(description) hash,images from thangbinh.places where contributor_name='Thăng Bình Explorer' and status='approved' for update",
  );
  let changed = 0;
  for (const p of places.rows) {
    const g = data("places").places.find(
      (x) => x.match === p.slug || x.name === p.name,
    );
    if (!g || !originalCopy.has(p.hash)) continue;
    const images = [
      ...new Set([
        ...p.images.map((image) => media[image] ?? image).filter((image) => image !== media["/images/beach.webp"]),
        ...g.images,
      ]),
    ];
    console.log(p.slug, images.length);
    await db.query(
      `update thangbinh.places set description=$2,short_description=$3,sources=$4,contributor_note=case when contributor_note like 'Biên soạn từ%' then null else contributor_note end,images=$5 where id=$1`,
      [
        p.id,
        g.description,
        g.short_description,
        JSON.stringify(g.sources),
        images,
      ],
    );
    changed++;
  }
  await db.query("commit");
  console.log("places updated", changed);
} catch (e) {
  await db.query("rollback").catch(() => {});
  console.error(e.code, e.constraint);
  process.exitCode = 1;
} finally {
  await db.end();
}
