import { describe, expect, it } from "vitest";
import { isInside, pointsInside } from "@/modules/tien-ich/commune-points";
import { valuesAt, type PointForecast } from "@/modules/tien-ich/point-forecast";

const SQUARE = [
  [108, 15],
  [109, 15],
  [109, 16],
  [108, 16],
];

describe("ghim trong xã", () => {
  it("điểm sinh ra nằm trong ranh giới và giữ nguyên giữa các lần", () => {
    const points = pointsInside(SQUARE, "Thăng Bình", 3);
    expect(points).toHaveLength(3);
    expect(points.every(({ lat, lng }) => isInside(SQUARE, lng, lat))).toBe(true);
    expect(pointsInside(SQUARE, "Thăng Bình", 3)).toEqual(points);
  });
});

describe("dự báo tại điểm", () => {
  const hours = ["00", "01", "02", "03"].map((hour) => `2026-12-28T${hour}:00`);
  const same = (value: number) => hours.map(() => value);
  const forecast: PointForecast = {
    time: hours,
    temperature_2m: same(21.4),
    apparent_temperature: same(22),
    relative_humidity_2m: same(70),
    precipitation: [9, 1, 2, 3],
    precipitation_probability: [99, 10, 40, 20],
    weather_code: same(3),
    wind_speed_10m: same(12),
    wind_direction_10m: same(90),
    wind_gusts_10m: same(30),
  };

  it("mưa và khả năng mưa lấy từ ba giờ sau mốc", () => {
    expect(valuesAt(forecast, hours[0])).toMatchObject({ temperature: 21, rain: 6, rainChance: 40 });
  });

  it("ngoài khoảng dự báo thì không có số liệu", () => {
    expect(valuesAt(forecast, "2027-01-30T00:00")).toBeNull();
  });
});
