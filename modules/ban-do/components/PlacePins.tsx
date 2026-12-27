"use client";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "@/modules/dia-diem/categories";
import { pickSpaced } from "@/modules/ban-do/declutter";
import { createPinCard } from "./pin-card";
import { photo } from "@/shared/lib/img";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";

/** Tên địa điểm chỉ hiện khi phóng đủ gần, để bản đồ không bị rối. */
const LABEL_ZOOM = 14;
/** Nhìn rộng hơn mức này thì chưa vẽ địa điểm, chỉ còn ranh giới xã. */
const MIN_PIN_ZOOM = 11;
/** Hai ghim đầy đủ cách nhau ít nhất chừng này điểm ảnh; gần hơn thì ghim kém ưu tiên thu thành chấm. */
const PIN_GAP = 44;

/** Thứ tự giành chỗ: địa điểm nổi bật trước, rồi tới nơi đã có ảnh. */
function rankOf(place: Place): number {
  if (place.featured) return 2;
  return place.images.length > 0 ? 1 : 0;
}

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
  const refresh = useRef<() => void>(() => {});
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
    const ranked = [...places].sort((a, b) => rankOf(b) - rankOf(a));
    /** Khoảng cách trên màn hình chỉ đổi khi đổi mức phóng, nên không cần tính lại lúc kéo bản đồ. */
    function declutter() {
      const zoom = map.getZoom();
      const points = ranked.map((p) => ({ id: p.id, ...map.project([p.lat, p.lng], zoom) }));
      const full = pickSpaced(points, PIN_GAP);
      markers.current.forEach((marker, id) => {
        const isDot = !full.has(id) && selection.current !== id;
        marker.getElement()?.classList.toggle("is-dot", isDot);
        marker.getTooltip()?.getElement()?.classList.toggle("is-dot-label", isDot);
      });
    }
    refresh.current = declutter;
    function sync() {
      el.classList.toggle("show-labels", map.getZoom() >= LABEL_ZOOM);
      if (map.getZoom() < MIN_PIN_ZOOM) {
        group.remove();
        return;
      }
      group.addTo(map);
      declutter();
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
    // Ghim đang chọn luôn vẽ đầy đủ, kể cả khi nằm chen giữa các ghim khác.
    if (map.getZoom() >= MIN_PIN_ZOOM) refresh.current();
  }, [map, selectedId]);
  return null;
}
