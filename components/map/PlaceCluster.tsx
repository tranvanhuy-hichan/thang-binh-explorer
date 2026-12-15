"use client";
import L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "@/lib/categories";
import type { Place } from "@/types/database";

/** Zoom từ mức này trở lên thì hiện từng ghim, không gom nhóm nữa. */
export const CLUSTER_OFF_ZOOM = 15;
/** Tên địa điểm chỉ hiện khi phóng đủ gần, để bản đồ không bị rối. */
export const LABEL_ZOOM = 14;

export default function PlaceCluster({
  places,
  selectedId,
  onSelect,
}: {
  places: Place[];
  selectedId?: string;
  onSelect: (p: Place) => void;
}) {
  const map = useMap();
  const pick = useRef(onSelect);
  pick.current = onSelect;
  const signature = places.map((p) => p.id).join(",");
  useEffect(() => {
    const group = new MarkerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 58,
      disableClusteringAtZoom: CLUSTER_OFF_ZOOM,
      spiderfyOnMaxZoom: true,
      zoomToBoundsOnClick: true,
      animate: true,
      iconCreateFunction: (cluster) => {
        const n = cluster.getChildCount(),
          size = n >= 10 ? 52 : n >= 5 ? 46 : 40;
        return L.divIcon({
          className: "place-cluster",
          html: "<span>" + n + "</span>",
          iconSize: [size, size],
        });
      },
    });
    for (const p of places) {
      const c = categories[p.category],
        Icon = c.icon;
      const approximate = p.location_precision !== "exact";
      const label = approximate ? `${p.name} · vị trí gần đúng` : p.name;
      const marker = L.marker([p.lat, p.lng], {
        title: label,
        alt: label,
        icon: L.divIcon({
          className: ["map-marker", approximate && "is-approximate", p.id === selectedId && "active"].filter(Boolean).join(" "),
          iconSize: [34, 42],
          iconAnchor: [17, 40],
          html: renderToStaticMarkup(
            <span className="pin" style={approximate ? { color: c.color } : { background: c.color }}>
              <Icon size={17} strokeWidth={2.4} />
            </span>,
          ),
        }),
      });
      const tooltip = document.createElement("span");
      tooltip.textContent = label;
      marker.bindTooltip(tooltip, { direction: "bottom", permanent: true, className: "place-label" });
      marker.on("click", () => pick.current(p));
      group.addLayer(marker);
    }
    map.addLayer(group as unknown as L.Layer);
    const el = map.getContainer(),
      sync = () => el.classList.toggle("show-labels", map.getZoom() >= LABEL_ZOOM);
    sync();
    map.on("zoomend", sync);
    return () => {
      map.off("zoomend", sync);
      map.removeLayer(group as unknown as L.Layer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, signature, selectedId]);
  return null;
}
