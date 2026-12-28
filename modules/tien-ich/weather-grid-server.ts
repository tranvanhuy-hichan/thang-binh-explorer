import "server-only";
import { unstable_cache } from "next/cache";
import { FRAME_HOURS, GRID, STEP_HOURS, gridPoints, type WeatherGrid } from "./weather-grid";

const URL_BASE = "https://api.open-meteo.com/v1/forecast";
const FORECAST_DAYS = 5;
/*
 * Mỗi điểm lưới tính một lượt gọi Open-Meteo (gói miễn phí 10.000 lượt/ngày).
 * 513 điểm làm mới 3 giờ một lần là khoảng 4.100 lượt; một lần gọi phải dưới 600 điểm (giới hạn mỗi phút).
 */
const CACHE_SECONDS = 10_800;

type Location = {
  hourly: {
    time: string[];
    precipitation: number[];
    temperature_2m: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
  };
};

/** Mỗi giờ một mốc; mưa là tổng 3 giờ kể từ mốc đó. */
function toGrid(locations: Location[]): WeatherGrid {
  const grid: WeatherGrid = { times: [], rain: [], temperature: [], speed: [], direction: [] };
  const hours = locations[0].hourly.time;
  for (let hour = 0; hour < hours.length; hour += STEP_HOURS) {
    grid.times.push(hours[hour]);
    grid.rain.push(
      locations.map(({ hourly }) => {
        // Open-Meteo ghi mưa của giờ vừa qua, nên tổng từ mốc này là các giờ liền sau.
        const next = hourly.precipitation.slice(hour + 1, hour + 1 + FRAME_HOURS);
        return Math.round(next.reduce((sum, value) => sum + value, 0) * 10) / 10;
      }),
    );
    grid.temperature.push(locations.map(({ hourly }) => Math.round(hourly.temperature_2m[hour])));
    grid.speed.push(locations.map(({ hourly }) => Math.round(hourly.wind_speed_10m[hour])));
    grid.direction.push(locations.map(({ hourly }) => Math.round(hourly.wind_direction_10m[hour])));
  }
  return grid;
}

async function fetchGrid(): Promise<WeatherGrid> {
  const points = gridPoints();
  const params = new URLSearchParams({
    latitude: points.map((point) => point.lat).join(","),
    longitude: points.map((point) => point.lng).join(","),
    hourly: "precipitation,temperature_2m,wind_speed_10m,wind_direction_10m",
    timezone: "Asia/Ho_Chi_Minh",
    forecast_days: String(FORECAST_DAYS),
  });
  // Phản hồi gốc vượt giới hạn 2 MB của bộ đệm fetch, nên chỉ đệm bản đã rút gọn.
  const response = await fetch(URL_BASE + "?" + params, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error("Open-Meteo " + response.status);
  return toGrid((await response.json()) as Location[]);
}

/** Lỗi thì ném ra, không đệm lại, để lần sau thử tiếp. */
export const getWeatherGrid = unstable_cache(
  fetchGrid,
  ["weather-grid", String(STEP_HOURS), GRID.lats.join(), GRID.lngs.join()],
  {
    revalidate: CACHE_SECONDS,
  },
);
