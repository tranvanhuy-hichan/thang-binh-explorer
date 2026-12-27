"use client";
import { useEffect, useRef, useState } from "react";
import { Circle, MapContainer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { Layers, Maximize2, Navigation, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { categories } from "@/modules/dia-diem/models/categories";
import type { Place } from "@/shared/types/database";
import { Base, type BaseKey } from "./base";
import SmoothWheelZoom from "./SmoothWheelZoom";
import RouteInfo from "./RouteInfo";
import RouteLine from "./RouteLine";
import { useRoute } from "./useRoute";
import type { Route } from "@/modules/ban-do/models/route";

/** Bán kính vòng tròn (mét) cho nơi chỉ biết vị trí gần đúng. */
const APPROXIMATE_RADIUS = 450;
type Props = {
  lat: number;
  lng: number;
  name: string;
  category: Place["category"];
  directions: string;
  approximate?: boolean;
};

function pinIcon(category: Place["category"], approximate: boolean) {
  const { icon: Icon, color } = categories[category];
  return L.divIcon({
    className: "map-marker" + (approximate ? " is-approximate" : ""),
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: renderToStaticMarkup(
      <span className="pin" style={approximate ? { color } : { background: color }}>
        <Icon size={17} strokeWidth={2.4} />
      </span>,
    ),
  });
}

/** Leaflet không tự biết khi khung đổi cỡ (mở toàn màn hình, xoay máy). */
function FollowSize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function Canvas({
  lat,
  lng,
  category,
  approximate = false,
  style,
  isFull,
  route,
}: Props & { style: BaseKey; isFull: boolean; route: Route | null }) {
  // Trên màn hình cảm ứng, bản đồ nằm giữa trang không bắt thao tác kéo, để vuốt vẫn cuộn được trang.
  const [isTouch] = useState(() => matchMedia("(pointer: coarse)").matches);
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={approximate ? 14 : 15}
      scrollWheelZoom={false}
      zoomSnap={0}
      zoomControl={isFull || !isTouch}
      dragging={isFull || !isTouch}
    >
      <Base style={style} />
      <FollowSize />
      {route && <RouteLine route={route} />}
      {isFull && <SmoothWheelZoom />}
      {approximate && (
        <Circle
          center={[lat, lng]}
          radius={APPROXIMATE_RADIUS}
          interactive={false}
          pathOptions={{ color: "#15765c", weight: 2, dashArray: "6 6", fillOpacity: 0.1 }}
        />
      )}
      <Marker position={[lat, lng]} icon={pinIcon(category, approximate)} interactive={false} />
    </MapContainer>
  );
}

/** Bản đồ ở trang chi tiết: xem tại chỗ, đổi lớp địa hình hay vệ tinh, mở toàn màn hình, chỉ đường. */
export default function PlaceMiniMap(props: Props) {
  const t = useT();
  const [style, setStyle] = useState<BaseKey>("outdoors");
  const [isFull, setFull] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const way = useRoute({ lat: props.lat, lng: props.lng });

  useEffect(() => {
    if (isFull) dialog.current?.showModal();
  }, [isFull]);

  const isSatellite = style === "satellite";
  const layerLabel = isSatellite ? t("Xem bản đồ địa hình") : t("Xem ảnh vệ tinh");
  const layers = (
    <button
      type="button"
      className="pm-layers"
      aria-pressed={isSatellite}
      aria-label={layerLabel}
      title={layerLabel}
      onClick={() => setStyle(isSatellite ? "outdoors" : "satellite")}
    >
      <Layers size={18} aria-hidden="true" />
    </button>
  );
  const directions = (
    <a className="pm-go" href={props.directions} target="_blank" rel="noreferrer">
      <Navigation size={16} aria-hidden="true" />
      {t("Chỉ đường")}
    </a>
  );

  return (
    <div className="pm">
      <Canvas key={props.lat + "," + props.lng} {...props} style={style} isFull={false} route={way.route} />
      {layers}
      <button
        type="button"
        className="pm-expand"
        aria-label={t("Mở rộng bản đồ")}
        title={t("Mở rộng bản đồ")}
        onClick={() => setFull(true)}
      >
        <Maximize2 size={18} />
      </button>
      <RouteInfo state={way} />
      {isFull && (
        <dialog ref={dialog} className="pm-dialog" aria-label={props.name} onClose={() => setFull(false)}>
          <header>
            <b>{props.name}</b>
            <button type="button" aria-label={t("Đóng")} onClick={() => dialog.current?.close()}>
              <X size={20} />
            </button>
          </header>
          <div className="pm pm-full">
            <Canvas {...props} style={style} isFull route={way.route} />
            {layers}
            <div className="pm-bottom">{directions}</div>
            <RouteInfo state={way} />
          </div>
        </dialog>
      )}
    </div>
  );
}
