import { describe, expect, it } from "vitest";
import { coordinates, normalize, parseMapsURL, pointInPolygon, slugify, visitLocation } from "@/shared/lib/geo";

describe("chữ tiếng Việt", () => {
  it("bỏ dấu để tìm kiếm", () => {
    expect(normalize("  Đình Làng Thăng Bình ")).toBe("dinh lang thang binh");
  });

  it("tạo mã đường dẫn", () => {
    expect(slugify("Chợ Được (Bình Triều)!")).toBe("cho-duoc-binh-trieu");
  });
});

describe("tọa độ", () => {
  it("loại giá trị ngoài phạm vi", () => {
    expect(coordinates(15.7, 108.3)).toBe(true);
    expect(coordinates(91, 108.3)).toBe(false);
    expect(coordinates(Number.NaN, 108.3)).toBe(false);
  });

  it.each([
    "https://www.google.com/maps/@15.74,108.35,15z",
    "https://maps.google.com/?q=15.74,108.35",
    "https://www.google.com/maps/place/X/data=!3d15.74!4d108.35",
  ])("đọc tọa độ từ %s", (url) => {
    expect(parseMapsURL(url)).toEqual([15.74, 108.35]);
  });

  it("trả null khi liên kết không có tọa độ hoặc bị hỏng", () => {
    expect(parseMapsURL("https://example.com")).toBeNull();
    expect(parseMapsURL("%E0%A4%A")).toBeNull();
  });

  it("biết điểm nằm trong hay ngoài ranh giới", () => {
    const square = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    expect(pointInPolygon(5, 5, square)).toBe(true);
    expect(pointInPolygon(15, 5, square)).toBe(false);
  });
});

describe("chỉ đường", () => {
  const place = { name: "Bãi Rạng", address_new: "", commune_new: "Thăng An", lat: 15.7, lng: 108.4 };

  it("chỉ dẫn thẳng tới điểm khi tọa độ chính xác", () => {
    const location = visitLocation({ ...place, location_precision: "exact" });
    expect(location.href).toContain("destination=15.7,108.4");
    expect(location.approximate).toBe(false);
  });

  it("chỉ mở khu vực khi tọa độ ước lượng", () => {
    const location = visitLocation({ ...place, location_precision: "area" });
    expect(location.approximate).toBe(true);
    expect(location.href).toContain("/maps/search/");
  });
});
