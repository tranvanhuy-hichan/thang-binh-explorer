"use client";
import { useEffect, useState } from "react";
import { Popup, useMapEvents } from "react-leaflet";
import type { LatLng } from "leaflet";
import { useLocale, useT } from "@/shared/i18n/client";
import { isInside } from "@/modules/tien-ich/commune-points";
import { fetchPointForecasts, valuesAt, type PointForecast } from "@/modules/tien-ich/point-forecast";
import { skyOf } from "@/modules/tien-ich/sky";
import { compassName, FRAME_HOURS } from "@/modules/tien-ich/weather-grid";
import type { FeatureCollection, Polygon } from "geojson";

const NEXT_SHOWN = 4;

type Props = {
  at: LatLng | null;
  onPick: (at: LatLng | null) => void;
  time: string | undefined;
  communes: FeatureCollection | null;
};

function usePoint(at: LatLng | null) {
  const [result, setResult] = useState<{ at: LatLng; forecast: PointForecast | null } | null>(null);
  useEffect(() => {
    if (!at) return;
    const controller = new AbortController();
    fetchPointForecasts([at], controller.signal)
      .then(([forecast]) => setResult({ at, forecast }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ at, forecast: null });
      });
    return () => controller.abort();
  }, [at]);
  return result && result.at === at ? result : null;
}

function placeName(at: LatLng, communes: FeatureCollection | null) {
  const inside = communes?.features.find((feature) =>
    isInside((feature.geometry as Polygon).coordinates[0], at.lng, at.lat),
  );
  return inside ? String(inside.properties?.name) : null;
}

function Details({ forecast, time }: { forecast: PointForecast; time: string }) {
  const t = useT();
  const now = valuesAt(forecast, time);
  if (!now) return <p>{t("Chưa lấy được dự báo. Vui lòng thử lại sau.")}</p>;
  const sky = skyOf(now.code);
  const facts = [
    [t("Gió"), `${now.wind} km/h · ${t(compassName(now.direction))}`],
    [t("Gió giật"), `${now.gust} km/h`],
    [t("Mưa 3 giờ"), `${now.rain} mm`],
    [t("Khả năng mưa"), `${now.rainChance}%`],
    [t("Độ ẩm"), `${now.humidity}%`],
    [t("Cảm giác"), `${now.feels}°`],
  ];
  const start = forecast.time.indexOf(time);
  const later = Array.from({ length: NEXT_SHOWN }, (_, i) => forecast.time[start + (i + 1) * FRAME_HOURS]);
  return (
    <>
      <div className="wm-pop-now">
        <sky.Icon size={34} aria-hidden="true" />
        <b>{now.temperature}°</b>
        <span>{t(sky.label)}</span>
      </div>
      <dl className="wm-pop-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="wm-pop-next">
        {later.filter(Boolean).map((hour) => {
          const values = valuesAt(forecast, hour)!;
          const { Icon, label } = skyOf(values.code);
          return (
            <li key={hour}>
              <small>{hour.slice(11, 16)}</small>
              <Icon size={18} role="img" aria-label={t(label)} />
              <b>{values.temperature}°</b>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Chạm vào bản đồ hay một ghim để xem dự báo đúng tại điểm đó, ở mốc đang chọn. */
export default function PointInfo({ at, onPick, time, communes }: Props) {
  const t = useT();
  const locale = useLocale();
  useMapEvents({ click: (event) => onPick(event.latlng) });
  const result = usePoint(at);
  if (!at || !time) return null;
  const commune = placeName(at, communes);
  const when = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(time + ":00+07:00"));
  return (
    <Popup
      className="wm-pop"
      position={at}
      minWidth={230}
      maxWidth={250}
      autoPanPaddingTopLeft={[12, 60]}
      autoPanPaddingBottomRight={[12, 90]}
      eventHandlers={{ remove: () => onPick(null) }}
    >
      <header>
        <b>{commune ?? `${at.lat.toFixed(2)}°, ${at.lng.toFixed(2)}°`}</b>
        <small>{when}</small>
      </header>
      {!result && <p>{t("Đang tải dự báo…")}</p>}
      {result && !result.forecast && <p>{t("Chưa lấy được dự báo. Vui lòng thử lại sau.")}</p>}
      {result?.forecast && <Details forecast={result.forecast} time={time} />}
    </Popup>
  );
}
