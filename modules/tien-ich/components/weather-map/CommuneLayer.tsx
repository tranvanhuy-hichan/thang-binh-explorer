"use client";
import { useEffect, useMemo, useState } from "react";
import { Marker, Pane, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowUp, Droplet, Thermometer } from "lucide-react";
import type { FeatureCollection, Polygon } from "geojson";
import Boundaries from "@/modules/ban-do/components/Boundaries";
import { pointsInside } from "@/modules/tien-ich/commune-points";
import { fetchPointForecasts, valuesAt, type PointForecast, type PointValues } from "@/modules/tien-ich/point-forecast";
import type { LayerKey } from "./layers";

/** Từ mức này mới vẽ đường viền; xa hơn thì sáu xã chỉ còn là một đốm. */
const BORDER_ZOOM = 8;
/** Từ mức này mới ghi tên xã; xa hơn thì tên đè lên nhau. */
const NAME_ZOOM = 10.2;
/** Từ mức này mới ghim số liệu trong từng xã. */
const PIN_ZOOM = 10.8;
const PINS_PER_COMMUNE = 3;
/** Màn hình điện thoại hẹp, ít ghim hơn cho khỏi che tên xã. */
const PHONE_PINS_PER_COMMUNE = 2;

/** Theo mức phóng ngay trong lúc đang phóng; chỉ dựng lại khi vượt qua một ngưỡng. */
function useZoomSteps() {
  const [, setStep] = useState("");
  const map = useMapEvents({
    zoom: () => {
      const zoom = map.getZoom();
      map.getContainer().classList.toggle("wm-no-names", zoom < NAME_ZOOM);
      setStep(`${zoom >= BORDER_ZOOM}${zoom >= PIN_ZOOM}`);
    },
  });
  useEffect(() => {
    map.getContainer().classList.toggle("wm-no-names", map.getZoom() < NAME_ZOOM);
  }, [map]);
  return { hasBorders: map.getZoom() >= BORDER_ZOOM, hasPins: map.getZoom() >= PIN_ZOOM };
}

function pinsOf(data: FeatureCollection | null) {
  if (!data) return [];
  const count = matchMedia("(max-width: 768px)").matches ? PHONE_PINS_PER_COMMUNE : PINS_PER_COMMUNE;
  return data.features.flatMap((feature) => {
    const ring = (feature.geometry as Polygon).coordinates[0];
    return pointsInside(ring, String(feature.properties?.name), count);
  });
}

function pinIcon(layer: LayerKey, values: PointValues) {
  const content = {
    // Mũi tên chỉ hướng gió thổi đi, ngược với hướng gió tới.
    wind: (
      <>
        <ArrowUp size={13} strokeWidth={3} style={{ transform: `rotate(${values.direction + 180}deg)` }} />
        {values.wind} km/h
      </>
    ),
    rain: (
      <>
        <Droplet size={12} strokeWidth={2.6} />
        {values.rain} mm
      </>
    ),
    temperature: (
      <>
        <Thermometer size={13} strokeWidth={2.6} />
        {values.temperature}°
      </>
    ),
  }[layer];
  return L.divIcon({
    className: "wm-pin",
    iconSize: [0, 0],
    html: renderToStaticMarkup(<span className={"is-" + layer}>{content}</span>),
  });
}

/** Dự báo tại các ghim, chỉ hỏi một lần khi lần đầu phóng đủ gần. */
function usePinForecasts(points: { lat: number; lng: number }[], isWanted: boolean) {
  const [forecasts, setForecasts] = useState<PointForecast[]>([]);
  const isNeeded = isWanted && points.length > 0 && forecasts.length === 0;
  useEffect(() => {
    if (!isNeeded) return;
    const controller = new AbortController();
    fetchPointForecasts(points, controller.signal)
      .then(setForecasts)
      // Lỗi thì không ghim, bản đồ vẫn dùng được; thu ra rồi phóng lại sẽ hỏi lại.
      .catch((error) => {
        if (!controller.signal.aborted) console.warn("Không lấy được số liệu ghim", error);
      });
    return () => controller.abort();
  }, [isNeeded, points]);
  return forecasts;
}

type Props = {
  data: FeatureCollection | null;
  layer: LayerKey;
  time: string | undefined;
  onPick: (at: L.LatLng) => void;
};

/** Ranh giới sáu xã và vài ghim số liệu trong mỗi xã, theo lớp đang xem. */
export default function CommuneLayer({ data, layer, time, onPick }: Props) {
  const { hasBorders, hasPins } = useZoomSteps();
  const points = useMemo(() => pinsOf(data), [data]);
  const forecasts = usePinForecasts(points, hasPins);
  return (
    <>
      {/* Lớp riêng để đường viền không bị nhân màu với lớp dự báo. */}
      <Pane name="communes" className="wm-communes" style={{ zIndex: 460 }}>
        {hasBorders && <Boundaries kind="new" data={data} isFilled={false} />}
      </Pane>
      {hasPins &&
        time &&
        forecasts.map((forecast, i) => {
          const values = valuesAt(forecast, time);
          if (!values) return null;
          return (
            <Marker
              key={i}
              position={points[i]}
              icon={pinIcon(layer, values)}
              eventHandlers={{ click: () => onPick(L.latLng(points[i])) }}
            />
          );
        })}
    </>
  );
}
