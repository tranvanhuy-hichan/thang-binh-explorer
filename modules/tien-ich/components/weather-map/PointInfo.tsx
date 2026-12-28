"use client";
import { useState } from "react";
import { Popup, useMapEvents } from "react-leaflet";
import type { LatLng } from "leaflet";
import { useT } from "@/shared/i18n/client";
import { compassName, nearest, sample, type WeatherGrid } from "@/modules/tien-ich/weather-grid";

/** Chạm vào bản đồ để xem số liệu tại điểm đó, ở mốc đang chọn. */
export default function PointInfo({ grid, frame }: { grid: WeatherGrid; frame: number }) {
  const t = useT();
  const [at, setAt] = useState<LatLng | null>(null);
  useMapEvents({ click: (event) => setAt(event.latlng) });
  if (!at) return null;
  const read = (values: number[][]) => sample(values[frame], at.lat, at.lng);
  const temperature = read(grid.temperature);
  const rain = read(grid.rain);
  const speed = read(grid.speed);
  if (temperature === null || rain === null || speed === null) return null;
  // Hướng là góc, không nội suy được qua mốc 0/360, nên lấy của điểm lưới gần nhất.
  const direction = nearest(grid.direction[frame], at.lat, at.lng) ?? 0;
  return (
    <Popup position={at} eventHandlers={{ remove: () => setAt(null) }}>
      <b>{Math.round(temperature)}°C</b>
      <br />
      {t("Mưa {n} mm trong 3 giờ", { n: Math.round(rain * 10) / 10 })}
      <br />
      {t("Gió {speed} km/h hướng {direction}", { speed: Math.round(speed), direction: t(compassName(direction)) })}
    </Popup>
  );
}
