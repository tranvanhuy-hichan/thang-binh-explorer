"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Navigation } from "lucide-react";
import PlacePhoto from "@/modules/dia-diem/components/PlacePhoto";
import { RouteActionButton, RouteSummary } from "@/modules/ban-do/components/RouteInfo";
import type { Place } from "@/shared/types/database";
import { visitLocation } from "@/shared/lib/geo";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";
import Badge from "./Badge";

export default function PlacePanel({ explorer, place }: { explorer: ExplorerState; place: Place }) {
  const t = useT();
  const { saved, toggle, way } = explorer;
  const active = place;
  const location = visitLocation(place);
  return (
    <div className="tb-map-place" id="map-place-panel">
      <div className="tb-map-place-summary">
        <div className="tb-map-place-photo">
          <PlacePhoto place={active} />
        </div>
        <div>
          <Badge place={active} />
          <p>{active.short_description}</p>
        </div>
      </div>
      <RouteSummary state={way} />
      <div className="tb-map-place-actions">
        <a className="btn" href={location.href} target="_blank" rel="noreferrer">
          <Navigation size={16} aria-hidden="true" /> {t("Chỉ đường")}
        </a>
        <RouteActionButton state={way} />
        <Link
          className="outline tb-map-detail"
          href={`/dia-diem/${active.slug}`}
          aria-label={t("Chi tiết")}
          title={t("Chi tiết")}
        >
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <button
          className="outline tb-map-save"
          aria-label={(saved.includes(active.id) ? t("Bỏ lưu ") : t("Lưu ")) + active.name}
          aria-pressed={saved.includes(active.id)}
          onClick={() => toggle(active.id)}
        >
          <Bookmark size={18} fill={saved.includes(active.id) ? "currentColor" : "none"} />
        </button>
      </div>
    </div>
  );
}
