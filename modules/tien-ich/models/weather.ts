import "server-only";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from "lucide-react";
import { center } from "@/shared/lib/geo";

/** Dự báo của Open-Meteo: miễn phí cho mục đích phi thương mại, không cần khóa, phải ghi nguồn (CC BY 4.0). */
const URL_BASE = "https://api.open-meteo.com/v1/forecast";
const HOURS_SHOWN = 12;
export const HEAVY_RAIN_MM = 50;
export const STRONG_WIND_KMH = 40;

export function skyOf(code: number) {
  if (code === 0) return { label: "Trời quang", Icon: Sun };
  if (code <= 2) return { label: "Ít mây", Icon: CloudSun };
  if (code === 3) return { label: "Nhiều mây", Icon: Cloud };
  if (code <= 48) return { label: "Sương mù", Icon: CloudFog };
  if (code <= 57) return { label: "Mưa phùn", Icon: CloudDrizzle };
  if (code >= 95) return { label: "Dông", Icon: CloudLightning };
  return { label: "Có mưa", Icon: CloudRain };
}

export type Weather = {
  now: { temperature: number; feels: number; humidity: number; wind: number; code: number };
  hours: { time: string; temperature: number; rainChance: number; code: number }[];
  days: {
    date: string;
    code: number;
    max: number;
    min: number;
    rain: number;
    rainChance: number;
    wind: number;
    sunrise: string;
    sunset: string;
    uv: number;
  }[];
};

export async function getWeather(): Promise<Weather | null> {
  const params = new URLSearchParams({
    latitude: String(center[0]),
    longitude: String(center[1]),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset,uv_index_max",
    timezone: "Asia/Ho_Chi_Minh",
    forecast_days: "7",
  });
  try {
    const response = await fetch(URL_BASE + "?" + params, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const { current, hourly, daily } = data;
    // Bắt đầu từ giờ hiện tại, ví dụ "2026-12-25T20".
    const thisHour = String(current.time).slice(0, 13);
    const first = Math.max(
      0,
      hourly.time.findIndex((time: string) => time.startsWith(thisHour)),
    );
    return {
      now: {
        temperature: Math.round(current.temperature_2m),
        feels: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        wind: Math.round(current.wind_speed_10m),
        code: current.weather_code,
      },
      hours: hourly.time.slice(first, first + HOURS_SHOWN).map((time: string, i: number) => ({
        time: time.slice(11, 16),
        temperature: Math.round(hourly.temperature_2m[first + i]),
        rainChance: hourly.precipitation_probability[first + i],
        code: hourly.weather_code[first + i],
      })),
      days: daily.time.map((date: string, i: number) => ({
        date,
        code: daily.weather_code[i],
        max: Math.round(daily.temperature_2m_max[i]),
        min: Math.round(daily.temperature_2m_min[i]),
        rain: Math.round(daily.precipitation_sum[i]),
        rainChance: daily.precipitation_probability_max[i],
        wind: Math.round(daily.wind_speed_10m_max[i]),
        sunrise: String(daily.sunrise[i]).slice(11, 16),
        sunset: String(daily.sunset[i]).slice(11, 16),
        uv: Math.round(daily.uv_index_max[i]),
      })),
    };
  } catch {
    return null;
  }
}
