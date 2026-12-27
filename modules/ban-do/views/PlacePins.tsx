"use client";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "@/modules/dia-diem/models/categories";
import { isPinZoom } from "./pin-zoom";
import { createPinCard } from "./pin-card";
import { photo } from "@/shared/lib/img";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";

/** Tên địa điểm chỉ hiện khi phóng đủ gần, để bản đồ không bị rối. */
const LABEL_ZOOM = 14;

export default function PlacePins({
  places,
  selectedId,
  onSelect,
}: {
  places: Place[];
  selectedId?: string;
  onSelect: (p: Place) => void;
}) {
  const map = useMap();
  const t = useT();
  const pick = useRef(onSelect);
  pick.current = onSelect;
  const currentPlaces = useRef(places);
  currentPlaces.current = places;
  const selection = useRef(selectedId);
  selection.current = selectedId;
  const markers = useRef(new Map<string, L.Marker>());
  const signature = JSON.stringify(places.map((p) => [p.id, p.lat, p.lng, p.category, p.name, p.location_precision]));
  useEffect(() => {
    const group = L.layerGroup();
    const card = createPinCard(map);
    for (const p of places) {
      const c = categories[p.category],
        Icon = c.icon;
      const label = p.name;
      const marker = L.marker([p.lat, p.lng], {
        zIndexOffset: selection.current === p.id ? 1000 : 0,
        icon: L.divIcon({
          className: "map-marker",
          iconSize: [34, 42],
          iconAnchor: [17, 40],
          html: renderToStaticMarkup(
            <span className="pin" style={{ background: c.color }}>
              <Icon size={17} strokeWidth={2.4} />
            </span>,
          ),
        }),
      });
      const tooltip = document.createElement("span");
      tooltip.textContent = label;
      marker.bindTooltip(tooltip, { direction: "bottom", permanent: true, className: "place-label" });
      marker.on("add", () => {
        marker.getElement()?.classList.toggle("active", selection.current === p.id);
        marker.getElement()?.setAttribute("aria-label", label);
      });
      marker.on("mouseover", () =>
        card.show({
          position: marker.getLatLng(),
          kicker: t(c.label),
          title: p.name,
          area: t("Xã {commune_new}", { commune_new: p.commune_new }),
          color: c.color,
          image: p.images[0] && photo(p.images[0], 160),
          iconSvg: renderToStaticMarkup(<Icon size={24} />),
        }),
      );
      marker.on("mouseout", card.hide);
      marker.on("click", () => {
        card.hide();
        const place = currentPlaces.current.find((item) => item.id === p.id);
        if (place) pick.current(place);
      });
      markers.current.set(p.id, marker);
      group.addLayer(marker);
    }
    const el = map.getContainer();
    function sync() {
      el.classList.toggle("show-labels", map.getZoom() >= LABEL_ZOOM);
      if (isPinZoom(map)) group.addTo(map);
      else group.remove();
    }
    sync();
    map.on("zoomend", sync);
    map.on("zoomstart movestart", card.hide);
    return () => {
      map.off("zoomend", sync);
      map.off("zoomstart movestart", card.hide);
      card.hide();
      group.remove();
      markers.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, signature]);
  useEffect(() => {
    markers.current.forEach((marker, id) => {
      const active = id === selectedId;
      marker.getElement()?.classList.toggle("active", active);
      const zIndex = active ? 1000 : 0;
      if (marker.options.zIndexOffset !== zIndex) marker.setZIndexOffset(zIndex);
    });
  }, [selectedId]);
  return null;
}
