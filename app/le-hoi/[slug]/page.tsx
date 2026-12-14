import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Award, ExternalLink } from "lucide-react";
import { getFestival } from "@/lib/festivals";
import ShareLink from "@/components/share-link";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const f = await getFestival((await params).slug);
  return f ? { title: f.name + " · Thăng Bình Explorer", description: f.summary } : { title: "Không tìm thấy lễ hội" };
}
export default async function Festival({ params }: Props) {
  const f = await getFestival((await params).slug);
  if (!f) notFound();
  return (
    <main className="document">
      <p className="sb-eyebrow">Lễ hội</p>
      <h1>{f.name}</h1>
      <p className="lead">{f.summary}</p>
      <div className="button-row"><ShareLink title={f.name} /></div>
      <div className="detail-grid">
        <div className="detail-main">
          <section className="form-panel">
            <h2>Về lễ hội</h2>
            {f.description.split("\n\n").map((t, i) => (
              <p className="prose" key={i}>{t}</p>
            ))}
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
    </main>
  );
}
