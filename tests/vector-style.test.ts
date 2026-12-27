import { describe, expect, it } from "vitest";
import type { StyleSpecification } from "maplibre-gl";
import { prepareStyle } from "@/modules/ban-do/vector-style";

const style = {
  version: 8,
  sources: {},
  layers: [
    { id: "boundary", type: "line", source: "a", "source-layer": "boundary" },
    { id: "poi", type: "symbol", source: "a", "source-layer": "poi" },
    { id: "road", type: "line", source: "a", "source-layer": "transportation" },
    { id: "place", type: "symbol", source: "a", "source-layer": "place", layout: { "text-field": ["get", "name"] } },
  ],
} as unknown as StyleSpecification;

describe("prepareStyle", () => {
  it("bỏ địa giới và điểm dịch vụ của nguồn", () => {
    expect(prepareStyle(style).layers.map((layer) => layer.id)).toEqual(["road", "place"]);
  });

  it("chỉ hiện chữ trong vùng cho phép và ưu tiên tên tiếng Việt", () => {
    const place = prepareStyle(style).layers[1];
    expect(JSON.stringify(place)).toContain('"within"');
    expect(JSON.stringify(place)).toContain("name:vi");
  });
});
