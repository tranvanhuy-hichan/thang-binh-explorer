"use client";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  GeoJSON,
  useMap,
  ScaleControl,
  Tooltip,
} from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { useEffect, useState } from "react";
import { Crosshair, Plus, Minus, Layers, Navigation2 } from "lucide-react";
import type { FeatureCollection } from "geojson";
import type { Place } from "@/types/database";
import { categories } from "@/lib/categories";
import { center } from "@/lib/geo";
import BoundaryControl from "./BoundaryControl";
import type { LayersState } from "./BoundaryControl";
import { Base, availableBases, type BaseKey } from "./base";
import { OfficeLayer } from "./OfficeLayer";
import PlaceCluster from "./PlaceCluster";
import type { Office } from "@/lib/guides";
type Props = {
  offices: Office[];
  officeMode: boolean;
  places: Place[];
  all: Place[];
  selected: Place | null;
  onSelect: (p: Place) => void;
  layers: LayersState;
  setLayers: (x: LayersState) => void;
};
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
function Boundaries({ kind, all }: { kind: "new" | "old"; all: Place[] }) {
  const map = useMap();
  const [data, setData] = useState<FeatureCollection | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/data/thang_binh_" + kind + ".geojson", { signal: ctrl.signal })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
    return () => ctrl.abort();
  }, [kind]);
  if (!data) return null;
  return (
    <GeoJSON
      data={data}
      style={(f) => ({
        color: kind === "new" ? areaColor(f?.properties?.name) : "#d97706",
        weight: kind === "new" ? 2.5 : 2,
        dashArray: kind === "old" ? "6, 6" : undefined,
        fillOpacity: kind === "new" ? 0.14 : 0.06,
      })}
      onEachFeature={(f, l) => {
        const name = String(f.properties.name);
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
          if (l instanceof L.Polygon)
            map.fitBounds(l.getBounds(), { maxZoom: 14 });
        });
      }}
    />
  );
}
function Camera({ selected }: { selected: Place | null }) {
  const map = useMap();
  useEffect(() => {
    if (selected)
      map.flyTo([selected.lat, selected.lng], 15, { duration: 0.65 });
  }, [map, selected]);
  useEffect(() => {
    const obs = new ResizeObserver(() => map.invalidateSize());
    obs.observe(map.getContainer());
    return () => obs.disconnect();
  }, [map]);
  return (
    <div className="map-tools">
      <button
        aria-label="Về trung tâm Thăng Bình"
        onClick={() => map.flyTo(center, 12)}
      >
        <Crosshair />
      </button>
      <div>
        <button aria-label="Phóng to" onClick={() => map.zoomIn()}>
          <Plus />
        </button>
        <button aria-label="Thu nhỏ" onClick={() => map.zoomOut()}>
          <Minus />
        </button>
      </div>
    </div>
  );
}
export default function ThangBinhMap({
  places,
  all,
  selected,
  onSelect,
  layers,
  setLayers,
  offices,
  officeMode,
}: Props) {
  const [base, setBase] = useState<BaseKey>("streets");
  useEffect(() => {
    try {
      const v = localStorage.getItem("tb-base");
      if (availableBases().some((b) => b.key === v)) setBase(v as BaseKey);
    } catch {}
  }, []);
  function pickBase(v: BaseKey) {
    setBase(v);
    try {
      localStorage.setItem("tb-base", v);
    } catch {}
  }
  return (
    <div className="map-frame">
      <MapContainer
        center={center}
        zoom={12}
        zoomControl={false}
        minZoom={11}
        maxZoom={19}
        maxBounds={[
          [15.1, 107.75],
          [16.4, 108.95],
        ]}
        maxBoundsViscosity={0.9}
      >
        <Base style={base} />
        <Marker
          position={[15.752, 108.503]}
          interactive={false}
          keyboard={false}
          icon={L.divIcon({
            className: "sea-label",
            html: "Biển Đông",
            iconSize: [110, 25],
          })}
        />
        <Camera selected={selected} />
        <OfficeLayer rows={offices} focus={officeMode} />
        <ScaleControl position="bottomleft" imperial={false} />
        {layers.current && <Boundaries kind="new" all={all} />}{" "}
        {layers.old && <Boundaries kind="old" all={all} />}
        <PlaceCluster places={places} selectedId={selected?.id} onSelect={onSelect} />
      </MapContainer>
      <div className="map-title panel">
        <span className="map-dot" /> Bản đồ trực tuyến
      </div>
      <BoundaryControl
        layers={layers}
        change={setLayers}
        base={base}
        setBase={pickBase}
      />
      <div className="north">
        <b>N</b>
        <Navigation2 size={25} fill="currentColor" />
      </div>
      <div className="legend panel">
        <span>
          <Layers size={14} />
          Chú giải
        </span>
        {Object.values(categories).map((c) => (
          <span key={c.label}>
            <i style={{ background: c.color }} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
