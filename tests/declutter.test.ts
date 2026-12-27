import { describe, expect, it } from "vitest";
import { groupByDistance, pickSpaced } from "@/modules/ban-do/declutter";

const points = [
  { id: "a", x: 0, y: 0 },
  { id: "b", x: 10, y: 0 },
  { id: "c", x: 100, y: 0 },
];

describe("giảm rối trên bản đồ", () => {
  it("giữ ghim ưu tiên, bỏ ghim đè lên nó", () => {
    expect([...pickSpaced(points, 30)]).toEqual(["a", "c"]);
  });

  it("gộp các điểm sát nhau", () => {
    const ids = groupByDistance(points, 30).map((group) => group.map((point) => point.id));
    expect(ids).toEqual([["a", "b"], ["c"]]);
  });
});
