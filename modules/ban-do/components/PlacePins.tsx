"use client";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "@/modules/dia-diem/categories";
import { layoutPins } from "@/modules/ban-do/declutter";
import { measureLabel } from "./pin-label";
import { createPinCard } from "./pin-card";
import { photo } from "@/shared/lib/img";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";

/** Nhìn rộng hơn mức này thì chưa vẽ địa điểm, chỉ còn ranh giới xã. */
const MIN_PIN_ZOOM = 11;
/** Nhìn rộng thì ghim thưa hơn; phóng từ mức này trở đi cho đứng gần nhau hơn. */
const CLOSE_ZOOM = 13;
const FAR_PIN_GAP = 52;
const CLOSE_PIN_GAP = 34;
const PIN_SIZE = 26;
/** Từ tâm ghim tới chữ; Leaflet tự cộng thêm 6px lề của tooltip. */
const LABEL_OFFSET = 9;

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
          className: "map-marker place-pin",
          iconSize: [PIN_SIZE, PIN_SIZE],
          iconAnchor: [PIN_SIZE / 2, PIN_SIZE / 2],
          html: renderToStaticMarkup(
            <span className="pin" style={{ background: c.color }}>
              <Icon size={14} strokeWidth={2.4} />
            </span>,
          ),
        }),
      });
      const tooltip = document.createElement("span");
      tooltip.textContent = label;
      tooltip.style.color = c.color;
      marker.bindTooltip(tooltip, { direction: "right", permanent: true, className: "place-label" });
      // Chưa có offset để lần xếp đầu tiên luôn đặt vị trí.
      delete marker.getTooltip()?.options.offset;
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
    const ranked = places.map((p) => ({ ...p, ...measureLabel(p.name) })).sort((a, b) => rankOf(b) - rankOf(a));
    /** Khoảng cách trên màn hình chỉ đổi khi đổi mức phóng, nên không cần tính lại lúc kéo bản đồ. */
    function declutter() {
      const zoom = map.getZoom();
      // Địa điểm đang chọn giành chỗ trước nên luôn được vẽ.
      const chosen = selection.current;
      const ordered = [...ranked].sort((a, b) => Number(b.id === chosen) - Number(a.id === chosen));
      const points = ordered.map(({ id, lat, lng, labelWidth, labelHeight }) => ({
        id,
        labelWidth,
        labelHeight,
        ...map.project([lat, lng], zoom),
      }));
      const layout = layoutPins(points, {
        gap: zoom < CLOSE_ZOOM ? FAR_PIN_GAP : CLOSE_PIN_GAP,
        radius: PIN_SIZE / 2,
        labelDistance: LABEL_OFFSET + 6,
      });
      markers.current.forEach((marker, id) => {
        marker.getElement()?.classList.toggle("is-hidden", !layout.has(id));
        placeLabel(marker, layout.get(id));
      });
    }
    function placeLabel(marker: L.Marker, side: "right" | "left" | null | undefined) {
      const label = marker.getTooltip();
      if (!label) return;
      label.getElement()?.classList.toggle("is-hidden", !side);
      // Đặt lại vị trí tốn công đo đạc, nên chỉ làm khi đổi bên.
      if (!side || (label.options.direction === side && label.options.offset)) return;
      label.options.direction = side;
      label.options.offset = L.point(side === "right" ? LABEL_OFFSET : -LABEL_OFFSET, 0);
      label.update();
    }
    refresh.current = declutter;
    function sync() {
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
    // Ghim đang chọn luôn được vẽ, kể cả khi nằm chen giữa các ghim khác.
    if (map.getZoom() >= MIN_PIN_ZOOM) refresh.current();
  }, [map, selectedId]);
  return null;
}
