"use client";
import Link from "next/link";
import { ArrowRight, Map as MapIcon, MapPin } from "lucide-react";
import type { Summary } from "@/modules/cam-nang/queries";
import { useSite } from "@/shared/content/site-context";
import { photo } from "@/shared/lib/img";
import type { Place } from "@/shared/types/database";
import { useT } from "@/shared/i18n/client";

export default function CommuneSection({ places, summaries }: { places: Place[]; summaries: Summary[] }) {
  const t = useT();
  const site = useSite();
  return (
    <section className="vt-sec tb-communes" aria-labelledby="communes-title">
      <header>
        <h2 id="communes-title">{t("Khám phá sáu xã")}</h2>
        <Link className="vt-link" href="/ban-do">
          <MapIcon size={17} aria-hidden="true" /> {t("Xem bản đồ")}
        </Link>
      </header>
      <div className="tb-commune-grid">
        {site.communes.map((commune) => {
          const points = places.filter((place) => place.commune_new === commune.name).length;
          const articles = summaries.filter((guide) => guide.area === commune.name).length;
          const credit = commune.image && site.images[commune.image];
          return (
            <article className="tb-commune-card" key={commune.name}>
              <Link className="tb-commune-link" href={`/kham-pha?${new URLSearchParams({ xa: commune.name })}`}>
                <div className="tb-commune-image">
                  {commune.image ? (
                    <img
                      src={photo(commune.image, 640)}
                      alt={credit ? t(credit.description) : ""}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <MapPin size={28} aria-hidden="true" />
                  )}
                </div>
                <div className="tb-commune-copy">
                  <h3>{commune.name}</h3>
                  <p>{t(commune.tagline)}</p>
                  <small>{t("{points} địa điểm · {articles} bài viết", { points, articles })}</small>
                </div>
                <ArrowRight className="tb-commune-arrow" size={16} aria-hidden="true" />
              </Link>
              {credit && (
                <a className="tb-commune-credit" href={credit.url} target="_blank" rel="noreferrer">
                  {t("Ảnh · {by}", { by: credit.by })}
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
