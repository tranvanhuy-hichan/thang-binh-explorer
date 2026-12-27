import Crumbs from "@/shared/ui/Crumbs";
import { getT } from "@/shared/i18n/server";
import HeroImg from "@/shared/ui/HeroImg";
import { photo } from "@/shared/lib/img";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CalendarPlus, MapPin, Award, ExternalLink } from "lucide-react";
import { getFestival, listFestivals } from "@/modules/le-hoi/models/festival.model";
import { festivalView } from "@/modules/le-hoi/models/festival-meta";
import { paragraphs } from "@/shared/lib/text";
import ShareLink from "@/shared/ui/share-link";
import Narration from "@/shared/ui/Narration";
import Countdown from "@/modules/le-hoi/views/Countdown";
import { nextOccurrence } from "@/modules/le-hoi/models/events";
import { getSite } from "@/shared/content/content.model";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const t = await getT();
  const f = await getFestival((await params).slug);
  return f
    ? { title: f.name + " · Thăng Bình Quê Tôi", description: f.summary }
    : { title: t("Không tìm thấy lễ hội") };
}
export default async function Festival({ params }: Props) {
  const t = await getT();

  const f = await getFestival((await params).slug);
  if (!f) notFound();
  const fallback = (await getSite()).banners["place-default"]?.image;
  const v = festivalView(f, fallback);
  const others = (await listFestivals()).filter((x) => x.slug !== f.slug);
  return (
    <>
      <Crumbs path="/le-hoi" label={f.name} />
      <main className="document fv-detail">
        <section className="fv-hero fv-hero-sm">
          <HeroImg src={v.image} position={v.position} />
          <div className="fv-hero-copy">
            <p className="sb-eyebrow">
              {t("Lễ hội")}
              {v.cal ? " · " + t(v.cal) : ""}
            </p>
            <h1>{f.name}</h1>
            <p>{f.summary}</p>
          </div>
        </section>
        <div className="button-row fv-actions">
          <Countdown festival={f} />
          {nextOccurrence(f) && (
            <a className="outline" href={`/le-hoi/${f.slug}/ics`}>
              <CalendarPlus size={15} aria-hidden="true" /> {t("Thêm vào lịch")}
            </a>
          )}
          <Narration text={`${f.name}.\n${f.summary}\n${f.description}`} />
          <ShareLink title={f.name} />
        </div>
        <div className="detail-grid">
          <div className="detail-main">
            <section className="form-panel">
              <h2>{t("Về lễ hội")}</h2>
              {paragraphs(f.description).map((t, i) => {
                if (!t.startsWith("## "))
                  return (
                    <p className="prose" key={i}>
                      {t}
                    </p>
                  );
                const [heading, ...body] = t.slice(3).split("\n");
                return (
                  <div key={i}>
                    <h3 className="prose-h">{heading}</h3>
                    {body.length > 0 && <p className="prose">{body.join("\n")}</p>}
                  </div>
                );
              })}
            </section>
            <section className="form-panel add-tip">
              <p className="sb-hand">{t("Bạn từng tham dự hoặc biết thêm?")}</p>
              <p>{t("Hãy kể lại để lễ hội được ghi chép đầy đủ hơn.")}</p>
              <Link className="btn" href="/cong-dong">
                {t("Viết chia sẻ")}
              </Link>
            </section>
          </div>
          <aside className="detail-side">
            <div className="form-panel">
              <h2>{t("Thông tin")}</h2>
              <dl className="info-grid">
                <div>
                  <dt>
                    <CalendarDays size={14} /> {t("Thời gian")}
                  </dt>
                  <dd>{f.when_text}</dd>
                </div>
                <div>
                  <dt>
                    <MapPin size={14} /> {t("Địa điểm")}
                  </dt>
                  <dd>{f.location_text}</dd>
                </div>
                {f.heritage && (
                  <div>
                    <dt>
                      <Award size={14} /> {t("Di sản")}
                    </dt>
                    <dd>{f.heritage}</dd>
                  </div>
                )}
              </dl>
            </div>
            {f.sources.length > 0 && (
              <div className="form-panel sources">
                <h2>{t("Nguồn tham khảo")}</h2>
                <ul>
                  {f.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.title}
                        <ExternalLink size={12} />
                      </a>
                    </li>
                  ))}
                </ul>
                <small>{t("Tổng hợp từ các nguồn trên, chưa đối chiếu với tài liệu của địa phương.")}</small>
              </div>
            )}
          </aside>
        </div>
        {others.length > 0 && (
          <section className="fv-more">
            <h2>{t("Lễ hội khác ở Thăng Bình")}</h2>
            <div className="fv-grid">
              {others.map((o) => {
                const ov = festivalView(o, fallback);
                return (
                  <Link key={o.id} href={"/le-hoi/" + o.slug} className="fv-card">
                    <div className="fv-card-img">
                      <img src={photo(ov.image, 640)} alt="" loading="lazy" style={{ objectPosition: ov.position }} />
                    </div>
                    <div className="fv-card-body">
                      <h3>{o.name}</h3>
                      <ul className="fv-meta">
                        <li>
                          <CalendarDays size={15} />
                          {t(ov.short)}
                        </li>
                      </ul>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
