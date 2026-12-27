import { describe, expect, it } from "vitest";
import { planTrip } from "@/modules/lich-trinh/models/planner";
import type { Place, PlaceCategory } from "@/shared/types/database";

function makePlace(id: string, category: PlaceCategory, lat: number, precision: "exact" | "area" = "exact") {
  return { id, category, lat, lng: 108.35, commune_new: "Thăng Bình", location_precision: precision } as Place;
}

const places = [
  makePlace("t1", "tourism", 15.7),
  makePlace("t2", "tourism", 15.71),
  makePlace("h1", "historical", 15.72),
  makePlace("f1", "food", 15.73),
  makePlace("e1", "entertainment", 15.74),
  makePlace("x1", "tourism", 15.7, "area"),
];

describe("gợi ý lịch trình", () => {
  it("nửa ngày chọn 3 điểm, một ngày chọn 5 điểm", () => {
    expect(planTrip(places, { length: "half", interests: [], commune: "" })).toHaveLength(3);
    expect(planTrip(places, { length: "day", interests: [], commune: "" })).toHaveLength(5);
  });

  it("không đưa điểm có tọa độ ước lượng vào tuyến", () => {
    const trip = planTrip(places, { length: "day", interests: ["tourism"], commune: "" });
    expect(trip.map((place) => place.id)).not.toContain("x1");
  });

  it("một ngày luôn có chỗ ăn", () => {
    const trip = planTrip(places, { length: "day", interests: ["tourism"], commune: "" });
    expect(trip.map((place) => place.category)).toContain("food");
  });

  it("trả danh sách rỗng khi không có điểm phù hợp", () => {
    expect(planTrip([], { length: "day", interests: [], commune: "" })).toEqual([]);
  });
});
