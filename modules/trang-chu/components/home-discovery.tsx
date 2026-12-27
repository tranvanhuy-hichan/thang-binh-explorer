"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GuideGrid from "@/modules/cam-nang/components/guide-grid";
import type { Summary } from "@/modules/cam-nang/queries";
import { PlaceGrid } from "@/modules/dia-diem/components/place-grid";
import { useSavedPlaces } from "@/modules/dia-diem/hooks/use-saved-places";
import { nextOccurrence } from "@/modules/le-hoi/events";
import TripCards from "@/modules/lich-trinh/components/trip-cards";
import type { Itinerary } from "@/modules/lich-trinh/itineraries";
import { useT } from "@/shared/i18n/client";
import type { Festival, Place } from "@/shared/types/database";
import FoodPicker from "./food-picker";
import CommuneSection from "./home/CommuneSection";
import FestivalCard from "./home/FestivalCard";
import HomeHero from "./home/HomeHero";

export default function HomeDiscovery({
  summaries,
  all,
  festivals,
  itineraries,
}: {
  summaries: Summary[];
  all: Place[];
  festivals: Festival[];
  itineraries: Itinerary[];
}) {
  const t = useT();
  const { saved, toggle } = useSavedPlaces();
  // Thứ tự đã được máy chủ xáo trộn, nên mỗi lần tải trang là một lựa chọn khác.
  const featured = all.filter((place) => place.featured);
  const picks = all.filter((place) => place.images.length > 0).slice(0, 12);
  const daysUntil = (festival: Festival) => nextOccurrence(festival)?.daysLeft ?? 999;
  const soonest = [...festivals].sort((a, b) => daysUntil(a) - daysUntil(b)).slice(0, 4);

  return (
    <main className="vt tb-home">
      <HomeHero featured={featured} />
      <CommuneSection places={all} summaries={summaries} />

      {picks.length > 0 && (
        <section className="vt-sec">
          <header>
            <h2>{t("Địa điểm nên ghé")}</h2>
            <Link className="vt-link" href="/kham-pha">
              {t("Tất cả địa điểm")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>
          <PlaceGrid places={picks} saved={saved} toggle={toggle} preview={{ wide: 2, narrow: 3 }} />
          <FoodPicker foods={all.filter((place) => place.category === "food")} />
        </section>
      )}

      <section className="vt-sec">
        <header>
          <h2>{t("Gợi ý lịch trình")}</h2>
          <Link className="vt-link" href="/lich-trinh">
            {t("Tất cả lịch trình")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <TripCards places={all} itineraries={itineraries} />
      </section>

      {festivals.length > 0 && (
        <section className="vt-sec">
          <header>
            <h2>{t("Lễ hội và văn hóa")}</h2>
            <Link className="vt-link" href="/le-hoi">
              {t("Tất cả lễ hội")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>
          <div className="fv-grid fv-home">
            {soonest.map((festival) => (
              <FestivalCard key={festival.id} festival={festival} />
            ))}
          </div>
        </section>
      )}

      <section className="vt-sec">
        <header>
          <h2>{t("Cẩm nang địa phương")}</h2>
          <Link className="vt-link" href="/cam-nang">
            {t("Tất cả bài viết")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <GuideGrid items={summaries.slice(0, 8)} preview={{ wide: 1, narrow: 2 }} />
      </section>
    </main>
  );
}
