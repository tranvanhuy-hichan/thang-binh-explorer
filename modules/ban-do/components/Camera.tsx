"use client";
import L from "leaflet";
import { useCallback, useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import { Compass, Minus, Plus } from "lucide-react";
import type { FeatureCollection } from "geojson";
import type { Office } from "@/modules/cam-nang/queries";
import { MOBILE_MAP_QUERY, OVERVIEW_CENTER, overviewZoom } from "@/modules/ban-do/map-view";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";
import UserLocation from "./UserLocation";

/** Chọn một nơi thì phóng tới mức này: thấy rõ đường, ngõ quanh điểm đó. */
const SELECTED_ZOOM = 17;

/** Điều khiển khung nhìn: bay tới mục đang chọn, ôm trọn xã đang lọc và các nút phóng to, thu nhỏ. */
export default function Camera({
  selected,
  selectedOffices,
  selectionRevision,
  onClearSelection,
  area,
  boundaries,
}: {
  selected: Place | null;
  selectedOffices: Office[];
  selectionRevision: number;
  onClearSelection: () => void;
  area: string;
  boundaries: FeatureCollection | null;
}) {
  const t = useT();

  const map = useMap();
  const [zoomLimits, setZoomLimits] = useState({ atMin: false, atMax: false });
  const officePoints = selectedOffices.flatMap((office) =>
    typeof office.lat === "number" && typeof office.lng === "number" ? [[office.lat, office.lng] as L.LatLngTuple] : [],
  );
  const officeCenter = officePoints.length ? L.latLngBounds(officePoints).getCenter() : null;
  const lat = selected?.lat ?? officeCenter?.lat;
  const lng = selected?.lng ?? officeCenter?.lng;
  const singlePoint =
    !!selected ||
    officePoints.length === 1 ||
    (officePoints.length > 1 &&
      officePoints.every(([lat, lng]) => lat === officePoints[0][0] && lng === officePoints[0][1]));

  const moveTo = useCallback(
    (point: L.LatLng, zoom: number, offset: number) => {
      const target = map.unproject(map.project(point, zoom).add([0, offset]), zoom);
      map.stop();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        map.setView(target, zoom, { animate: false });
      } else if (
        zoom === map.getZoom() &&
        map.project(map.getCenter(), zoom).distanceTo(map.project(target, zoom)) < map.getSize().y
      ) {
        map.panTo(target, { animate: true, duration: 0.35 });
      } else {
        map.flyTo(target, zoom, { duration: 0.55 });
      }
    },
    [map],
  );
  const locate = (point: L.LatLngTuple) => {
    onClearSelection();
    map.stop();
    const zoom = Math.max(Math.round(map.getZoom()), 14);
    moveTo(L.latLng(point), zoom, 0);
  };
  useEffect(() => {
    function updateZoomButtons() {
      const zoom = map.getZoom();
      setZoomLimits({ atMin: zoom <= map.getMinZoom(), atMax: zoom >= map.getMaxZoom() });
      const container = map.getContainer();
      container.style.setProperty("--map-pin-scale", String(Math.max(0.58, Math.min(1, 1 - (14 - zoom) * 0.085))));
      container.classList.toggle("tb-map-wide-view", zoom <= 10);
    }
    map.on("zoomend", updateZoomButtons);
    updateZoomButtons();
    return () => {
      map.off("zoomend", updateZoomButtons);
    };
  }, [map]);
  useEffect(() => {
    if (!area || !boundaries) return;
    const feature = boundaries.features.find((f) => f.properties?.name === area);
    if (!feature) return;
    const bounds = L.geoJSON(feature).getBounds();
    if (!bounds.isValid()) return;
    const mobile = window.matchMedia(MOBILE_MAP_QUERY).matches;
    map.fitBounds(
      bounds,
      mobile
        ? {
            maxZoom: 14,
            paddingTopLeft: [18, 115],
            paddingBottomRight: [18, 128],
            animate: false,
          }
        : { maxZoom: 14, padding: [22, 22], animate: false },
    );
  }, [area, boundaries, map]);
  useEffect(() => {
    if (typeof lat !== "number" || typeof lng !== "number") return;
    const frame = requestAnimationFrame(() => {
      const sheet = map.getContainer().closest(".tb-map-explorer")?.querySelector(".results");
      const offset =
        matchMedia(MOBILE_MAP_QUERY).matches && sheet
          ? Math.min(map.getSize().y * 0.3, Math.max(0, (sheet.clientHeight - 60) / 2))
          : 0;
      const currentZoom = Math.round(map.getZoom());
      const zoom = singlePoint ? Math.max(currentZoom, SELECTED_ZOOM) : currentZoom;
      moveTo(L.latLng(lat, lng), zoom, offset);
    });
    return () => cancelAnimationFrame(frame);
  }, [map, lat, lng, singlePoint, selectionRevision, moveTo]);
  useEffect(() => {
    const obs = new ResizeObserver(() => map.invalidateSize());
    obs.observe(map.getContainer());
    return () => obs.disconnect();
  }, [map]);
  return (
    <div className="map-tools">
      <UserLocation onLocate={locate} />
      <button
        aria-label={t("Về trung tâm Thăng Bình")}
        title={t("Về trung tâm Thăng Bình")}
        onClick={() => {
          onClearSelection();
          map.stop();
          moveTo(L.latLng(OVERVIEW_CENTER), overviewZoom(), 0);
        }}
      >
        <Compass />
      </button>
      <div>
        <button aria-label={t("Phóng to")} disabled={zoomLimits.atMax} onClick={() => map.zoomIn()}>
          <Plus />
        </button>
        <button aria-label={t("Thu nhỏ")} disabled={zoomLimits.atMin} onClick={() => map.zoomOut()}>
          <Minus />
        </button>
      </div>
    </div>
  );
}
