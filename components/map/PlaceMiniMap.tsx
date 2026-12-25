"use client";
import { useEffect, useRef, useState } from "react";
import { Circle, MapContainer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { Maximize2, Navigation, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { categories } from "@/lib/categories";
import type { Place } from "@/types/database";
import { Base } from "./base";
import SmoothWheelZoom from "./SmoothWheelZoom";

/** Bán kính vòng tròn (mét) cho nơi chỉ biết vị trí gần đúng. */
const APPROXIMATE_RADIUS = 450;
type Style = "streets" | "satellite";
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

function Canvas({ lat, lng, category, approximate = false, style, isFull }: Props & { style: Style; isFull: boolean }) {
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
      {isFull && <SmoothWheelZoom />}
      {approximate && <Circle center={[lat, lng]} radius={APPROXIMATE_RADIUS} interactive={false} pathOptions={{ color: "#15765c", weight: 2, dashArray: "6 6", fillOpacity: 0.1 }} />}
      <Marker position={[lat, lng]} icon={pinIcon(category, approximate)} interactive={false} />
    </MapContainer>
  );
}

/** Bản đồ ở trang chi tiết: xem tại chỗ, đổi phố hay vệ tinh, mở toàn màn hình, chỉ đường. */
export default function PlaceMiniMap(props: Props) {
  const t = useT();
  const [style, setStyle] = useState<Style>("streets");
  const [isFull, setFull] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isFull) dialog.current?.showModal();
  }, [isFull]);

  const styles: { key: Style; label: string }[] = [
    { key: "streets", label: t("Phố") },
    { key: "satellite", label: t("Vệ tinh") },
  ];
  function toolbar() {
    return (
      <div className="pm-styles" role="group" aria-label={t("Kiểu bản đồ")}>
        {styles.map((item) => (
          <button key={item.key} type="button" aria-pressed={style === item.key} onClick={() => setStyle(item.key)}>{item.label}</button>
        ))}
      </div>
    );
  }
  const directions = (
    <a className="pm-go" href={props.directions} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden="true" />{t("Chỉ đường")}</a>
  );
  const note = props.approximate ? <span className="pm-note">{t("Vị trí gần đúng")}</span> : null;

  return (
    <div className="pm">
      <Canvas key={props.lat + "," + props.lng} {...props} style={style} isFull={false} />
      {toolbar()}
      <button type="button" className="pm-expand" aria-label={t("Mở rộng bản đồ")} title={t("Mở rộng bản đồ")} onClick={() => setFull(true)}>
        <Maximize2 size={18} />
      </button>
      <div className="pm-bottom">{note}</div>
      {isFull && (
        <dialog ref={dialog} className="pm-dialog" aria-label={props.name} onClose={() => setFull(false)}>
          <header>
            <b>{props.name}</b>
            <button type="button" aria-label={t("Đóng")} onClick={() => dialog.current?.close()}><X size={20} /></button>
          </header>
          <div className="pm pm-full">
            <Canvas {...props} style={style} isFull />
            {toolbar()}
            <div className="pm-bottom">{directions}{note}</div>
          </div>
        </dialog>
      )}
    </div>
  );
}
