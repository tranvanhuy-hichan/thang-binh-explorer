import { describe, expect, it } from "vitest";
import { GRID, compassName, currentFrame, gridPoints, sample, windVector } from "@/modules/tien-ich/weather-grid";

describe("lưới thời tiết", () => {
  const latitudes = gridPoints().map((point) => point.lat);

  it("nội suy giữa các điểm lưới", () => {
    expect(sample(latitudes, 10.5, 110.3)).toBeCloseTo(10.5);
  });

  it("ngoài lưới thì không có giá trị", () => {
    expect(sample(latitudes, GRID.lats[0] - 1, 110)).toBeNull();
  });

  it("nội suy đúng cả ở vòng ngoài thưa hơn", () => {
    expect(sample(latitudes, 35, 150)).toBeCloseTo(35);
  });

  it("một lần gọi không vượt 600 điểm mỗi phút của Open-Meteo", () => {
    expect(latitudes.length).toBeLessThan(600);
  });

  it("gió bắc thổi xuống nam", () => {
    const { u, v } = windVector(10, 0);
    expect(u).toBeCloseTo(0);
    expect(v).toBeCloseTo(-10);
    expect(compassName(350)).toBe("Bắc");
  });

  it("chọn mốc đang diễn ra theo giờ Việt Nam", () => {
    const times = ["2026-12-28T00:00", "2026-12-28T03:00", "2026-12-28T06:00"];
    expect(currentFrame(times, Date.parse("2026-12-28T04:00:00+07:00"))).toBe(1);
    // Quá nửa giờ thì lấy mốc kế tiếp cho sát giờ thật.
    expect(currentFrame(times, Date.parse("2026-12-28T05:52:00+07:00"))).toBe(2);
  });
});
