"use client";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { nextOccurrence } from "@/modules/le-hoi/events";
import { festivalView } from "@/modules/le-hoi/festival-meta";
import { useSite } from "@/shared/content/site-context";
import { photo } from "@/shared/lib/img";
import type { Festival } from "@/shared/types/database";
import { useT } from "@/shared/i18n/client";

type Translate = ReturnType<typeof useT>;

function countdownLabel(t: Translate, next: { ongoing: boolean; daysLeft: number }) {
  if (next.ongoing) return t("Đang diễn ra");
  if (next.daysLeft === 1) return t("Ngày mai");
  return t("Còn {n} ngày", { n: next.daysLeft });
}

export default function FestivalCard({ festival }: { festival: Festival }) {
  const t = useT();
  const site = useSite();
  const v = festivalView(festival, site.banners["place-default"]?.image);
  const next = nextOccurrence(festival);
  return (
    <Link className="fv-card" href={`/le-hoi/${festival.slug}`}>
      <div className="fv-card-img">
        <img src={photo(v.image, 640)} alt="" loading="lazy" decoding="async" style={{ objectPosition: v.position }} />
        {v.cal && <span className="fv-chip">{t(v.cal)}</span>}
      </div>
      <div className="fv-card-body">
        <h3>{festival.name}</h3>
        <p>{festival.summary}</p>
        <ul className="fv-meta">
          <li>
            <CalendarDays size={15} aria-hidden="true" />
            {t(v.short)}
          </li>
          {next && (
            <li>
              <b>{countdownLabel(t, next)}</b>
            </li>
          )}
          <li>
            <MapPin size={15} aria-hidden="true" />
            {v.commune ? t("Xã {name}", { name: v.commune }) : v.place}
          </li>
        </ul>
        <em>
          {t("Xem chi tiết")} <ArrowRight size={15} aria-hidden="true" />
        </em>
      </div>
    </Link>
  );
}
