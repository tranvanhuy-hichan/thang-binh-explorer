"use client";
import { LocateFixed } from "lucide-react";
import L from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import type { FeatureCollection } from "geojson";
import { useT } from "@/shared/i18n/client";

/** Đủ gần để thấy tên xã và ghim số liệu, kể cả trên màn hình hẹp. */
const MIN_HOME_ZOOM = 11;

/** Một chạm bay tới sáu xã. */
export default function HomeButton({ map, communes }: { map: LeafletMap; communes: FeatureCollection }) {
  const t = useT();
  function goHome() {
    const bounds = L.geoJSON(communes).getBounds();
    map.flyTo(bounds.getCenter(), Math.max(MIN_HOME_ZOOM, map.getBoundsZoom(bounds)), { duration: 1.2 });
  }
  return (
    <button type="button" className="wm-home" aria-label={t("Phóng tới Thăng Bình")} onClick={goHome}>
      <LocateFixed size={16} aria-hidden="true" />
      <span>Thăng Bình</span>
    </button>
  );
}
