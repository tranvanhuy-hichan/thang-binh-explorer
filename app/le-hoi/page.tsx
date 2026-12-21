import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { listFestivals } from "@/lib/festivals";
import { festivalView } from "@/lib/festival-meta";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Lễ hội Thăng Bình · Thăng Bình Quê Tôi",
  description: "Lễ hội Bà Chợ Được, đua thuyền, lễ hội cầu ngư Bình Minh và các sinh hoạt văn hóa của vùng đất Thăng Bình.",
};
export default async function Page() {
  const list = await listFestivals();
  const [first, ...rest] = list;
  const lead = first && festivalView(first);
  return (
    <main className="fv">
      <section className="fv-hero">
        <img src={mediaUrl("/images/thuyen-thung.webp")} alt="" style={{ objectPosition: "center 70%" }} />
        <div className="fv-hero-copy">
          <p className="sb-eyebrow">Văn hóa</p>
          <h1>Lễ hội Thăng Bình</h1>
          <p>
            Những mùa hội gắn với sông, biển và chợ quê: tiếng trống rước Cộ, nhịp chèo trên mặt nước, lời hát bả trạo cầu cho biển lặng. Ngày tổ chức phần lớn theo âm lịch nên thay đổi theo từng năm.
          </p>
          <span className="fv-count">{list.length} lễ hội</span>
        </div>
      </section>

      {first && lead && (
        <Link href={"/le-hoi/" + first.slug} className="fv-feature" data-reveal>
          <div className="fv-feature-img">
            <img src={lead.image} alt="" style={{ objectPosition: lead.position }} />
          </div>
          <div className="fv-feature-body">
            <p className="fv-tag">Nổi bật</p>
            <h2>{first.name}</h2>
            <p>{first.summary}</p>
            <ul className="fv-meta">
              <li><CalendarDays size={16} />{lead.short}{lead.cal && <small>{lead.cal}</small>}</li>
              <li><MapPin size={16} />{lead.place}</li>
            </ul>
            <em>Xem chi tiết <ArrowRight size={16} /></em>
          </div>
        </Link>
      )}

      <div className="fv-grid" data-stagger data-reveal>
        {rest.map((f, i) => {
          const v = festivalView(f);
          return (
            <Link key={f.id} href={"/le-hoi/" + f.slug} className="fv-card" style={{ "--i": i } as React.CSSProperties}>
              <div className="fv-card-img">
                <img src={v.image} alt="" style={{ objectPosition: v.position }} />
                {v.cal && <span className="fv-chip">{v.cal}</span>}
              </div>
              <div className="fv-card-body">
                <h3>{f.name}</h3>
                <p>{f.summary}</p>
                <ul className="fv-meta">
                  <li><CalendarDays size={15} />{v.short}</li>
                  <li><MapPin size={15} />{v.place}</li>
                </ul>
                <em>Xem chi tiết <ArrowRight size={15} /></em>
              </div>
            </Link>
          );
        })}
      </div>

      <p className="fv-note">
        Thông tin tổng hợp từ báo chí và nguồn mở, chưa đối chiếu đầy đủ với tài liệu địa phương. Nếu bạn biết thêm về một lễ hội, hãy <Link className="text-link" href="/cong-dong">chia sẻ ở góc cộng đồng</Link>.
      </p>
    </main>
  );
}
