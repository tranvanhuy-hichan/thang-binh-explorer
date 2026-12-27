import Crumbs from "@/shared/ui/Crumbs";
import { getT } from "@/shared/i18n/server";
import HeroImg from "@/shared/ui/HeroImg";
import { photo } from "@/shared/lib/img";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { listFestivals } from "@/modules/le-hoi/models/festival.model";
import { festivalView } from "@/modules/le-hoi/models/festival-meta";
import Countdown from "@/modules/le-hoi/views/Countdown";
import { nextOccurrence } from "@/modules/le-hoi/models/events";
import { getSite } from "@/shared/content/content.model";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  const site = await getSite();
  const fallback = site.banners["place-default"]?.image;
  return {
    title: t("Lễ hội Thăng Bình · Thăng Bình Quê Tôi"),
    description: t(
      "Lễ hội Bà Chợ Được, đua thuyền, lễ hội cầu ngư Bình Minh và các sinh hoạt văn hóa của vùng đất Thăng Bình.",
    ),
  };
}
export default async function Page() {
  const t = await getT();
  const site = await getSite();
  const fallback = site.banners["place-default"]?.image;

  // Lễ hội sắp tới đứng trước; lễ chưa có ngày để cuối.
  const days = (f: Parameters<typeof nextOccurrence>[0]) => nextOccurrence(f)?.daysLeft ?? Infinity;
  const list = [...(await listFestivals())].sort((a, b) => days(a) - days(b) || 0);
  const [first, ...rest] = list;
  const lead = first && festivalView(first, fallback);
  return (
    <>
      <Crumbs path="/le-hoi" />
      <main className="fv">
        <section className="fv-hero">
          <HeroImg src={site.banners.festivals?.image} position={site.banners.festivals?.crop} />
          <div className="fv-hero-copy">
            <p className="sb-eyebrow">{t("Văn hóa")}</p>
            <h1>{t("Lễ hội Thăng Bình")}</h1>
            <p>{t(site.texts["festival-lead"] ?? "")}</p>
            <span className="fv-count">{t("{n} lễ hội", { n: list.length })}</span>
          </div>
        </section>

        {first && lead && (
          <Link href={"/le-hoi/" + first.slug} className="fv-feature" data-reveal>
            <div className="fv-feature-img">
              <img src={photo(lead.image, 1200)} alt="" style={{ objectPosition: lead.position }} />
            </div>
            <div className="fv-feature-body">
              <p className="fv-tag">{t("Nổi bật")}</p>
              <h2>{first.name}</h2>
              <p>{first.summary}</p>
              <Countdown festival={first} />
              <ul className="fv-meta">
                <li>
                  <CalendarDays size={16} />
                  {t(lead.short)}
                  {lead.cal && <small>{t(lead.cal)}</small>}
                </li>
                <li>
                  <MapPin size={16} />
                  {lead.commune ? t("Xã {name}", { name: lead.commune }) : lead.place}
                </li>
              </ul>
              <em>
                {t("Xem chi tiết")} <ArrowRight size={16} />
              </em>
            </div>
          </Link>
        )}

        <div className="fv-grid" data-stagger data-reveal>
          {rest.map((f, i) => {
            const v = festivalView(f, fallback);
            return (
              <Link
                key={f.id}
                href={"/le-hoi/" + f.slug}
                className="fv-card"
                style={{ "--i": i } as React.CSSProperties}
              >
                <div className="fv-card-img">
                  <img src={photo(v.image, 640)} alt="" loading="lazy" style={{ objectPosition: v.position }} />
                  {v.cal && <span className="fv-chip">{t(v.cal)}</span>}
                </div>
                <div className="fv-card-body">
                  <h3>{f.name}</h3>
                  <p>{f.summary}</p>
                  <Countdown festival={f} />
                  <ul className="fv-meta">
                    <li>
                      <CalendarDays size={15} />
                      {t(v.short)}
                    </li>
                    <li>
                      <MapPin size={15} />
                      {v.commune ? t("Xã {name}", { name: v.commune }) : v.place}
                    </li>
                  </ul>
                  <em>
                    {t("Xem chi tiết")} <ArrowRight size={15} />
                  </em>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="fv-note">
          {t(site.texts["festival-note"] ?? "")}{" "}
          <Link className="text-link" href="/cong-dong">
            {t("chia sẻ ở góc cộng đồng")}
          </Link>
          .
        </p>
      </main>
    </>
  );
}
