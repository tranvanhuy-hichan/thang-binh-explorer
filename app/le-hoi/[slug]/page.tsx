import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Award, ExternalLink } from "lucide-react";
import { getFestival, listFestivals } from "@/lib/festivals";
import { festivalView } from "@/lib/festival-meta";
import { paragraphs } from "@/lib/text";
import ShareLink from "@/components/share-link";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const f = await getFestival((await params).slug);
  return f ? { title: f.name + " · Thăng Bình Quê Tôi", description: f.summary } : { title: "Không tìm thấy lễ hội" };
}
export default async function Festival({ params }: Props) {
  const f = await getFestival((await params).slug);
  if (!f) notFound();
  const v = festivalView(f);
  const others = (await listFestivals()).filter((x) => x.slug !== f.slug);
  return (
    <main className="document fv-detail">
      <section className="fv-hero fv-hero-sm">
        <img src={v.image} alt="" style={{ objectPosition: v.position }} />
        <div className="fv-hero-copy">
          <p className="sb-eyebrow">Lễ hội{v.cal ? " · " + v.cal : ""}</p>
          <h1>{f.name}</h1>
          <p>{f.summary}</p>
        </div>
      </section>
      <div className="button-row"><ShareLink title={f.name} /></div>
      <div className="detail-grid">
        <div className="detail-main">
          <section className="form-panel">
            <h2>Về lễ hội</h2>
            {paragraphs(f.description).map((t, i) => {
              if (!t.startsWith("## ")) return <p className="prose" key={i}>{t}</p>;
              const [heading, ...body] = t.slice(3).split("\n");
              return <div key={i}><h3 className="prose-h">{heading}</h3>{body.length > 0 && <p className="prose">{body.join("\n")}</p>}</div>;
            })}
          </section>
          <section className="form-panel add-tip">
            <p className="sb-hand">Bạn từng tham dự hoặc biết thêm?</p>
            <p>Hãy kể lại để lễ hội được ghi chép đầy đủ hơn.</p>
            <Link className="btn" href="/cong-dong">Viết chia sẻ</Link>
          </section>
        </div>
        <aside className="detail-side">
          <div className="form-panel">
            <h2>Thông tin</h2>
            <dl className="info-grid">
              <div><dt><CalendarDays size={14} /> Thời gian</dt><dd>{f.when_text}</dd></div>
              <div><dt><MapPin size={14} /> Địa điểm</dt><dd>{f.location_text}</dd></div>
              {f.heritage && <div><dt><Award size={14} /> Di sản</dt><dd>{f.heritage}</dd></div>}
            </dl>
          </div>
          {f.sources.length > 0 && (
            <div className="form-panel sources">
              <h2>Nguồn tham khảo</h2>
              <ul>
                {f.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}<ExternalLink size={12} /></a></li>
                ))}
              </ul>
              <small>Tổng hợp từ các nguồn trên, chưa đối chiếu với tài liệu của địa phương.</small>
            </div>
          )}
        </aside>
      </div>
      {others.length > 0 && (
        <section className="fv-more">
          <h2>Lễ hội khác ở Thăng Bình</h2>
          <div className="fv-grid">
            {others.map((o) => {
              const ov = festivalView(o);
              return (
                <Link key={o.id} href={"/le-hoi/" + o.slug} className="fv-card">
                  <div className="fv-card-img"><img src={ov.image} alt="" style={{ objectPosition: ov.position }} /></div>
                  <div className="fv-card-body"><h3>{o.name}</h3><ul className="fv-meta"><li><CalendarDays size={15} />{ov.short}</li></ul></div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
