"use client";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "@/modules/dia-diem/categories";
import { layoutLevels } from "@/modules/ban-do/declutter";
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
/** Chóp nhọn thò xuống dưới phần tròn. Khớp với .pin::after trong CSS. */
const PIN_TAIL = 6;
/** Từ tâm ghim tới mép chữ. Khớp với .pin-name trong CSS. */
const LABEL_DISTANCE = 15;
/** Cách xếp được tính sẵn cho từng nửa mức phóng. */
const ZOOM_STEP = 0.5;
const MAX_PIN_ZOOM = 19;
const PIN_ZOOMS = Array.from(
  { length: (MAX_PIN_ZOOM - MIN_PIN_ZOOM) / ZOOM_STEP + 1 },
  (_, index) => MIN_PIN_ZOOM + index * ZOOM_STEP,
);

function sizeAt(zoom: number) {
  const gap = zoom < CLOSE_ZOOM ? FAR_PIN_GAP : CLOSE_PIN_GAP;
  return { gap, radius: PIN_SIZE / 2, labelDistance: LABEL_DISTANCE };
}

/** Làm tròn xuống, để khoảng cách thật luôn rộng hơn hoặc bằng lúc tính. */
function levelOf(zoom: number): number {
  const level = Math.floor(zoom / ZOOM_STEP) * ZOOM_STEP;
  return Math.min(MAX_PIN_ZOOM, Math.max(MIN_PIN_ZOOM, level));
}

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
          iconAnchor: [PIN_SIZE / 2, PIN_SIZE + PIN_TAIL],
          // Tên nằm chung một phần tử với ghim, nên khi phóng không phải đo và đặt lại từng tên.
          html: renderToStaticMarkup(
            <>
              <span className="pin" style={{ background: c.color }}>
                <Icon size={14} strokeWidth={2.4} />
              </span>
              <span className="pin-name" style={{ color: c.color }}>
                <span>{label}</span>
              </span>
            </>,
          ),
        }),
      });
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
    const points = [...places]
      .sort((a, b) => rankOf(b) - rankOf(a))
      .map((p) => ({ id: p.id, ...measureLabel(p.name), ...map.project([p.lat, p.lng], 0) }));
    let levels = new Map<number, Map<string, "right" | "left" | null>>();
    let shownLevel: number | null = null;

    function show() {
      const level = levelOf(map.getZoom());
      if (level === shownLevel) return;
      shownLevel = level;
      const layout = levels.get(level);
      markers.current.forEach((marker, id) => {
        const element = marker.getElement();
        const side = layout?.get(id);
        element?.classList.toggle("is-hidden", side === undefined);
        element?.classList.toggle("label-right", side === "right");
        element?.classList.toggle("label-left", side === "left");
      });
    }
    /** Tính lại khi đổi nơi đang chọn: nơi đó giành chỗ trước nên luôn được vẽ. */
    function rebuild() {
      const chosen = selection.current;
      const ordered = [...points].sort((a, b) => Number(b.id === chosen) - Number(a.id === chosen));
      levels = layoutLevels(ordered, PIN_ZOOMS, sizeAt);
      shownLevel = null;
      show();
    }
    refresh.current = rebuild;
    function sync() {
      if (map.getZoom() < MIN_PIN_ZOOM) {
        group.remove();
        return;
      }
      if (map.hasLayer(group)) {
        show();
        return;
      }
      group.addTo(map);
      shownLevel = null;
      show();
    }
    group.addTo(map);
    rebuild();
    sync();
    // Đổi ngay trong lúc đang phóng, không đợi thả tay.
    map.on("zoom", show);
    map.on("zoomend", sync);
    map.on("zoomstart movestart", card.hide);
    return () => {
      map.off("zoom", show);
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
    refresh.current();
  }, [map, selectedId]);
  return null;
}
