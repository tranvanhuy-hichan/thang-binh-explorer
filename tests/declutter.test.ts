import { describe, expect, it } from "vitest";
import { groupByDistance, layoutLevels, layoutPins } from "@/modules/ban-do/declutter";

const points = [
  { id: "a", x: 0, y: 0 },
  { id: "b", x: 10, y: 0 },
  { id: "c", x: 100, y: 0 },
];

describe("giảm rối trên bản đồ", () => {
  const size = { gap: 30, radius: 13, labelDistance: 15 };
  const labeled = points.map((point) => ({ ...point, labelWidth: 50, labelHeight: 14 }));

  it("giữ ghim ưu tiên, ẩn ghim đứng quá gần", () => {
    expect([...layoutPins(labeled, size).keys()]).toEqual(["a", "c"]);
  });

  it("chuyển tên sang trái khi bên phải đã có ghim, hết chỗ thì bỏ tên", () => {
    expect(layoutPins(labeled, size).get("a")).toBe("right");
    const near = [labeled[0], { ...labeled[2], x: 40 }];
    expect(layoutPins(near, size).get("a")).toBe("left");
    const squeezed = [labeled[0], { ...labeled[2], x: 40 }, { ...labeled[2], id: "d", x: -40 }];
    expect(layoutPins(squeezed, size).get("a")).toBeNull();
  });

  it("phóng to thêm thì hiện thêm, không mất nơi đã hiện", () => {
    const levels = layoutLevels(labeled, [0, 2], () => size);
    expect([...levels.get(0)!.keys()]).toEqual(["a", "c"]);
    expect([...levels.get(2)!.keys()].sort()).toEqual(["a", "b", "c"]);
  });

  it("gộp các điểm sát nhau", () => {
    const ids = groupByDistance(points, 30).map((group) => group.map((point) => point.id));
    expect(ids).toEqual([["a", "b"], ["c"]]);
  });
});
