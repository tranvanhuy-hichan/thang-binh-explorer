"use client";
import { useT } from "@/shared/i18n/client";
import L from "leaflet";
import { MapContainer, Marker, GeoJSON, useMap, ScaleControl } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { useCallback, useEffect, useState } from "react";
import { Compass, Plus, Minus, Layers, Navigation2 } from "lucide-react";
import type { FeatureCollection } from "geojson";
import type { Place } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/models/categories";
import BoundaryControl from "./BoundaryControl";
import type { LayersState } from "./BoundaryControl";
import { Base, baseStyles, type BaseKey } from "./base";
import { OfficeLayer } from "./OfficeLayer";
import PlacePins from "./PlacePins";
import SmoothWheelZoom from "./SmoothWheelZoom";
import type { Office } from "@/modules/cam-nang/models/guide.model";
import UserLocation from "./UserLocation";
import RouteLine from "./RouteLine";
import SiteMarkers from "./SiteMarkers";
import type { Route } from "@/modules/ban-do/models/route";
type Props = {
  /** Đường đi đang xem, từ chỗ người dùng tới điểm đã chọn. */
  route?: Route | null;
  offices: Office[];
  officeMode: boolean;
  places: Place[];
  area: string;
  selected: Place | null;
  onSelect: (p: Place) => void;
  selectedOffices: Office[];
  onSelectOffices: (offices: Office[]) => void;
  onClearSelection: () => void;
  selectionRevision: number;
  layers: LayersState;
  setLayers: (x: LayersState) => void;
};
/** Thu nhỏ được tới mức thấy cả thế giới; không giới hạn vùng kéo bản đồ. */
const MIN_ZOOM = 3;
const MOBILE_MAP_QUERY = "(max-width: 1023px)";
const OVERVIEW_CENTER: L.LatLngTuple = [15.71, 108.365];
const overviewZoom = () => (matchMedia(MOBILE_MAP_QUERY).matches ? 11 : 12);
/** Mỗi xã một màu riêng để dễ phân biệt. */
const AREA_COLOR: Record<string, string> = {
  "Thăng Bình": "#e11d48",
  "Thăng An": "#0ea5e9",
  "Thăng Trường": "#f59e0b",
  "Thăng Điền": "#10b981",
  "Thăng Phú": "#8b5cf6",
  "Đồng Dương": "#f97316",
};
const areaColor = (n: unknown) => AREA_COLOR[String(n)] ?? "#059669";
function useBoundaries(kind: "new" | "old", enabled = true) {
  const [data, setData] = useState<FeatureCollection | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    fetch("/data/thang_binh_" + kind + ".geojson", { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error("boundaries");
        return r.json();
      })
      .then(setData)
      .catch(() => {});
    return () => ctrl.abort();
  }, [kind, enabled]);
  return data;
}

/** Độ đậm màu bên trong ranh giới, để nhạt cho nền bản đồ vẫn đọc rõ. Tắt được bằng "Tô màu xã". */
const FILL_OPACITY = { new: 0.07, old: 0.03 };

function Boundaries({
  kind,
  data,
  isFilled,
}: {
  kind: "new" | "old";
  data: FeatureCollection | null;
  isFilled: boolean;
}) {
  const map = useMap();
  if (!data) return null;
  return (
    <GeoJSON
      data={data}
      style={(f) => ({
        className: `tb-boundary-${kind}`,
        color: kind === "new" ? areaColor(f?.properties?.name) : "#d97706",
        weight: kind === "new" ? 2.5 : 2,
        dashArray: kind === "old" ? "6, 6" : undefined,
        fillOpacity: isFilled ? FILL_OPACITY[kind] : 0,
      })}
      onEachFeature={(f, l) => {
        const name = String(f.properties.name);
        if (kind === "old") {
          const fullName = String(f.properties.full_name || name);
          const note = String(f.properties.merger_note || "");
          l.bindTooltip(note ? `${fullName} · ${note}` : fullName, {
            sticky: true,
            direction: "top",
          });
        }
        if (kind === "new" && l instanceof L.Polygon) {
          const middle = l.getBounds().getCenter();
          const label = L.marker(middle, {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: "area-label",
              iconSize: [110, 16],
              iconAnchor: [55, 8],
              html: renderToStaticMarkup(<span style={{ color: areaColor(name) }}>{name}</span>),
            }),
          });
          l.on("add", () => label.addTo(map));
          l.on("remove", () => label.remove());
        }
        l.on("click", () => {
          if (l instanceof L.Polygon) map.fitBounds(l.getBounds(), { maxZoom: 14 });
        });
      }}
    />
  );
}
function Camera({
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
      const zoom = singlePoint ? Math.max(currentZoom, 15) : currentZoom;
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
export default function ThangBinhMap({
  places,
  area,
  selected,
  onSelect,
  selectedOffices,
  onSelectOffices,
  onClearSelection,
  selectionRevision,
  layers,
  setLayers,
  offices,
  officeMode,
  route,
}: Props) {
  const t = useT();

  const [base, setBase] = useState<BaseKey>("outdoors");
  const [hasRoads, setHasRoads] = useState(true);
  const currentBoundaries = useBoundaries("new");
  const oldBoundaries = useBoundaries("old", layers.old);
  useEffect(() => {
    try {
      const v = localStorage.getItem("tb-base-v3");
      if (baseStyles.some((b) => b.key === v)) setBase(v as BaseKey);
      setHasRoads(localStorage.getItem("tb-roads") !== "off");
    } catch {}
  }, []);
  function pickBase(v: BaseKey) {
    setBase(v);
    try {
      localStorage.setItem("tb-base-v3", v);
    } catch {}
  }
  function pickRoads(v: boolean) {
    setHasRoads(v);
    try {
      localStorage.setItem("tb-roads", v ? "on" : "off");
    } catch {}
  }
  return (
    <div className="map-frame">
      <MapContainer
        center={OVERVIEW_CENTER}
        zoom={overviewZoom()}
        zoomControl={false}
        minZoom={MIN_ZOOM}
        maxZoom={19}
        scrollWheelZoom={false}
        zoomSnap={0}
        zoomAnimationThreshold={6}
        bounceAtZoomLimits={false}
      >
        <Base style={base} roads={hasRoads} />
        <SmoothWheelZoom />
        <Marker
          position={[15.752, 108.503]}
          interactive={false}
          keyboard={false}
          icon={L.divIcon({
            className: "sea-label",
            html: t("Biển Đông"),
            iconSize: [110, 25],
          })}
        />
        <Camera
          selected={selected}
          selectedOffices={selectedOffices}
          selectionRevision={selectionRevision}
          onClearSelection={onClearSelection}
          area={area}
          boundaries={currentBoundaries}
        />
        <OfficeLayer rows={offices} focus={officeMode && !area} onSelect={onSelectOffices} selected={selectedOffices} />
        <SiteMarkers />
        <ScaleControl position="bottomleft" imperial={false} />
        {layers.current && <Boundaries kind="new" data={currentBoundaries} isFilled={layers.fill} />}
        {layers.old && <Boundaries kind="old" data={oldBoundaries} isFilled={layers.fill} />}
        <PlacePins places={places} selectedId={selected?.id} onSelect={onSelect} />
        {route && <RouteLine route={route} bottomRoom={matchMedia("(max-width: 1023px)").matches ? 0.5 : 0} />}
      </MapContainer>
      <div className="map-title panel">
        <span className="map-dot" /> {area ? t("Xã {area}", { area }) : t("Bản đồ Thăng Bình")}
      </div>
      <BoundaryControl
        layers={layers}
        change={setLayers}
        base={base}
        setBase={pickBase}
        roads={hasRoads}
        setRoads={pickRoads}
      />
      <div className="north">
        <b>N</b>
        <Navigation2 size={25} fill="currentColor" />
      </div>
      <div className="legend panel">
        <span>
          <Layers size={14} />
          {t("Chú giải")}
        </span>
        {Object.values(categories).map((c) => (
          <span key={c.label}>
            <i style={{ background: c.color }} />
            {t(c.label)}
          </span>
        ))}
      </div>
    </div>
  );
}
