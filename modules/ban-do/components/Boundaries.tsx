"use client";
import L from "leaflet";
import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GeoJSON, useMap } from "react-leaflet";
import type { FeatureCollection } from "geojson";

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
export function useBoundaries(kind: "new" | "old", enabled = true) {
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

export default function Boundaries({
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
