import Link from "next/link";
import { sql } from "@/shared/db/db";
import { todayJd, isoFromJd } from "@/modules/le-hoi/models/events";
import { requireAdmin } from "@/modules/quan-tri/auth/require";

export const dynamic = "force-dynamic";
const num = new Intl.NumberFormat("vi-VN");
const day = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}`;

export default async function Page({ searchParams }: { searchParams: Promise<{ ngay?: string }> }) {
  await requireAdmin();
  const span = [7, 30, 90].includes(Number((await searchParams).ngay)) ? Number((await searchParams).ngay) : 30;
  const today = todayJd();
  const from = isoFromJd(today - span + 1);
  const [daily, pages, places, queue] = await Promise.all([
    sql<{ day: string; n: number }>(
      "select to_char(day,'YYYY-MM-DD') as day, sum(count)::int as n from thangbinh.stats_daily where kind='view' and day >= $1 group by day",
      [from],
    ),
    sql<{ ref: string; n: number }>(
      "select ref, sum(count)::int as n from thangbinh.stats_daily where kind='view' and day >= $1 group by ref order by n desc, ref limit 15",
      [from],
    ),
    sql<{ slug: string; name: string; view: number; save: number; checkin: number; want: number; directions: number }>(
      `select p.slug, p.name,
        coalesce(sum(s.count) filter (where s.kind='view'),0)::int as view,
        coalesce(sum(s.count) filter (where s.kind='save'),0)::int as save,
        coalesce(sum(s.count) filter (where s.kind='checkin'),0)::int as checkin,
        coalesce(sum(s.count) filter (where s.kind in ('want','worth','tasty')),0)::int as want,
        coalesce(sum(s.count) filter (where s.kind='directions'),0)::int as directions
       from thangbinh.places p join thangbinh.stats_daily s
         on s.day >= $1 and (s.ref = p.id::text or s.ref = '/dia-diem/' || p.slug)
       group by p.id order by view desc, save desc, p.name limit 20`,
      [from],
    ),
    sql<{ places: number; notes: number; reports: number }>(
      `select (select count(*) from thangbinh.places where status='pending')::int as places,
        (select count(*) from thangbinh.community_notes where status='pending')::int as notes,
        (select count(*) from thangbinh.reports where status='open')::int as reports`,
    ),
  ]);
  const byDay = new Map(daily.rows.map((r) => [r.day, r.n]));
  const series = Array.from({ length: span }, (_, i) => {
    const d = isoFromJd(today - span + 1 + i);
    return { day: d, n: byDay.get(d) ?? 0 };
  });
  const total = series.reduce((s, r) => s + r.n, 0),
    max = Math.max(1, ...series.map((r) => r.n));
  const q = queue.rows[0];
  return (
    <main className="document ad">
      <h1>Thống kê</h1>
      <p className="button-row">
        {[7, 30, 90].map((n) => (
          <Link key={n} className={n === span ? "btn" : "outline"} href={"/admin/thong-ke?ngay=" + n}>
            {n} ngày
          </Link>
        ))}
      </p>
      <div className="adm-tiles">
        <div>
          <b>{num.format(total)}</b>
          <span>lượt xem trang</span>
        </div>
        <div>
          <b>{num.format(q.places)}</b>
          <span>địa điểm chờ duyệt</span>
        </div>
        <div>
          <b>{num.format(q.notes)}</b>
          <span>chia sẻ chờ duyệt</span>
        </div>
        <div>
          <b>{num.format(q.reports)}</b>
          <span>báo cáo đang mở</span>
        </div>
      </div>
      <section className="form-panel">
        <h2>Lượt xem theo ngày</h2>
        {total === 0 ? (
          <p>Chưa có lượt xem nào trong khoảng này. Số liệu được tính từ khi bật thống kê.</p>
        ) : (
          <figure className="adm-chart">
            <small>Cao nhất: {num.format(max)} lượt/ngày</small>
            <div className="adm-bars" aria-hidden="true">
              {series.map((r) => (
                <span key={r.day} title={`${day(r.day)}: ${num.format(r.n)} lượt`}>
                  <i style={{ height: `${(r.n / max) * 100}%` }} />
                </span>
              ))}
            </div>
            <figcaption>
              <span>{day(series[0].day)}</span>
              <span>{day(series[series.length - 1].day)}</span>
            </figcaption>
            <details>
              <summary>Xem bảng số</summary>
              <table className="adm-table">
                <tbody>
                  {series
                    .filter((r) => r.n)
                    .map((r) => (
                      <tr key={r.day}>
                        <th>{day(r.day)}</th>
                        <td>{num.format(r.n)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </details>
          </figure>
        )}
      </section>
      <section className="form-panel adm-scroll">
        <h2>Địa điểm được quan tâm</h2>
        <table className="adm-table">
          <thead>
            <tr>
              <th>Địa điểm</th>
              <th>Xem</th>
              <th>Lưu</th>
              <th>Check-in</th>
              <th>Cảm nhận</th>
              <th>Chỉ đường</th>
            </tr>
          </thead>
          <tbody>
            {places.rows.map((p) => (
              <tr key={p.slug}>
                <th>
                  <Link href={"/dia-diem/" + p.slug}>{p.name}</Link>
                </th>
                <td>{p.view}</td>
                <td>{p.save}</td>
                <td>{p.checkin}</td>
                <td>{p.want}</td>
                <td>{p.directions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="form-panel adm-scroll">
        <h2>Trang xem nhiều</h2>
        <table className="adm-table">
          <tbody>
            {pages.rows.map((r) => (
              <tr key={r.ref}>
                <th>{r.ref}</th>
                <td>{num.format(r.n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
