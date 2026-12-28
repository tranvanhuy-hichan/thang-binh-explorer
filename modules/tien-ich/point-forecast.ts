import { FRAME_HOURS } from "./weather-grid";

/* Dự báo đúng tại vị trí, gọi thẳng từ trình duyệt: chi tiết hơn lưới và không tốn hạn mức của máy chủ. */
const URL_BASE = "https://api.open-meteo.com/v1/forecast";
const FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "precipitation",
  "precipitation_probability",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
] as const;

export type PointForecast = { time: string[] } & Record<(typeof FIELDS)[number], number[]>;

export type PointValues = {
  temperature: number;
  feels: number;
  humidity: number;
  rain: number;
  rainChance: number;
  code: number;
  wind: number;
  direction: number;
  gust: number;
};

export async function fetchPointForecasts(
  points: { lat: number; lng: number }[],
  signal: AbortSignal,
): Promise<PointForecast[]> {
  const params = new URLSearchParams({
    latitude: points.map((point) => point.lat.toFixed(3)).join(","),
    longitude: points.map((point) => point.lng.toFixed(3)).join(","),
    hourly: FIELDS.join(","),
    timezone: "Asia/Ho_Chi_Minh",
    forecast_days: "5",
  });
  const response = await fetch(URL_BASE + "?" + params, { signal });
  if (!response.ok) throw new Error("Open-Meteo " + response.status);
  const data = await response.json();
  // Một điểm thì Open-Meteo trả một đối tượng, nhiều điểm trả mảng.
  const locations: { hourly: PointForecast }[] = Array.isArray(data) ? data : [data];
  return locations.map((location) => location.hourly);
}

/** Số liệu tại một mốc giờ; mưa và khả năng mưa tính cho 3 giờ kể từ mốc. Ngoài khoảng dự báo thì null. */
export function valuesAt(forecast: PointForecast, time: string): PointValues | null {
  const hour = forecast.time.indexOf(time);
  if (hour < 0) return null;
  const next = (values: number[]) => values.slice(hour + 1, hour + 1 + FRAME_HOURS);
  const rain = next(forecast.precipitation).reduce((sum, value) => sum + value, 0);
  return {
    temperature: Math.round(forecast.temperature_2m[hour]),
    feels: Math.round(forecast.apparent_temperature[hour]),
    humidity: Math.round(forecast.relative_humidity_2m[hour]),
    rain: Math.round(rain * 10) / 10,
    rainChance: Math.max(0, ...next(forecast.precipitation_probability)),
    code: forecast.weather_code[hour],
    wind: Math.round(forecast.wind_speed_10m[hour]),
    direction: forecast.wind_direction_10m[hour],
    gust: Math.round(forecast.wind_gusts_10m[hour]),
  };
}
