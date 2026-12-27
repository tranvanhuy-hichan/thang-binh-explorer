import "server-only";
import { center } from "@/shared/lib/geo";
import type { Weather } from "./weather";

/*
 * Bão: GDACS (hệ thống cảnh báo thiên tai của Liên Hợp Quốc và Ủy ban châu Âu).
 * Mưa, gió: dự báo Open-Meteo đã dùng cho thẻ thời tiết. Đây là tín hiệu tự động, không thay bản tin chính thức.
 */
const GDACS = "https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=TC&alertlevel=green;orange;red";
/** Khung Biển Đông và vùng biển lân cận. */
const AREA = { west: 100, east: 135, south: 3, north: 25 };
const NEAR_KM = 800;
const RAIN_WATCH_MM = 50;
const RAIN_DANGER_MM = 100;
const WIND_WATCH_KMH = 40;
const WIND_DANGER_KMH = 62;

export type Level = "none" | "watch" | "danger";
export type Typhoon = { name: string; distance: number; speed: number; url: string };
export type RainDay = { date: string; rain: number; wind: number; level: Level };

type Feature = {
  geometry: { coordinates: [number, number] };
  properties: {
    eventname: string;
    iscurrent: string;
    todate: string;
    severitydata?: { severity?: number };
    url?: { report?: string };
  };
};

function distanceKm(lat: number, lng: number) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat - center[0]) * rad) / 2) ** 2 +
    Math.cos(center[0] * rad) * Math.cos(lat * rad) * Math.sin(((lng - center[1]) * rad) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}

/** Trả null khi không hỏi được, để trang không báo nhầm là "không có bão". */
async function getTyphoons(): Promise<Typhoon[] | null> {
  try {
    const response = await fetch(GDACS, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { features: Feature[] };
    const recent = Date.now() - 2 * 86_400_000;
    return data.features
      .filter(({ geometry, properties }) => {
        const [lng, lat] = geometry.coordinates;
        const isInArea = lng >= AREA.west && lng <= AREA.east && lat >= AREA.south && lat <= AREA.north;
        return isInArea && properties.iscurrent === "true" && Date.parse(properties.todate + "Z") > recent;
      })
      .map(({ geometry, properties }) => ({
        name: properties.eventname.replace(/-\d+$/, ""),
        distance: distanceKm(geometry.coordinates[1], geometry.coordinates[0]),
        speed: Math.round(properties.severitydata?.severity ?? 0),
        url: properties.url?.report ?? "https://www.gdacs.org",
      }));
  } catch {
    return null;
  }
}

function dayLevel(rain: number, wind: number): Level {
  if (rain >= RAIN_DANGER_MM || wind >= WIND_DANGER_KMH) return "danger";
  if (rain >= RAIN_WATCH_MM || wind >= WIND_WATCH_KMH) return "watch";
  return "none";
}

/** level null nghĩa là thiếu dữ liệu và phần lấy được cũng chưa thấy gì đáng lo. */
export async function getStorm(weather: Weather | null) {
  const typhoons = await getTyphoons();
  const days: RainDay[] = (weather?.days ?? [])
    .slice(0, 5)
    .map((day) => ({ date: day.date, rain: day.rain, wind: day.wind, level: dayLevel(day.rain, day.wind) }));
  let level: Level | null = typhoons && weather ? "none" : null;
  if (typhoons?.length || days.some((day) => day.level === "watch")) level = "watch";
  if (typhoons?.some((typhoon) => typhoon.distance <= NEAR_KM) || days.some((day) => day.level === "danger"))
    level = "danger";
  return { level, typhoons, days };
}

export type Storm = Awaited<ReturnType<typeof getStorm>>;

export const LEVEL_TEXT: Record<Level, string> = {
  none: "Chưa thấy dấu hiệu bão, mưa lớn trong 5 ngày tới",
  watch: "Cần để ý: có thể mưa to, gió mạnh hoặc bão ngoài khơi",
  danger: "Nguy cơ cao: mưa rất to, gió mạnh hoặc bão đến gần",
};
