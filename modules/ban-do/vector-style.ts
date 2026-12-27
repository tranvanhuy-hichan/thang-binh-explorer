import type { FilterSpecification, StyleSpecification } from "maplibre-gl";

/*
 * Chỉ hiện chữ trong đất liền Đà Nẵng, Quảng Nam. Nguồn OpenStreetMap ghi tên Trung Quốc đặt ở
 * Hoàng Sa, Trường Sa nên mọi chữ ngoài vùng này đều bị ẩn.
 */
const LABEL_AREA: GeoJSON.Polygon = {
  type: "Polygon",
  coordinates: [
    [
      [107.2, 14.9],
      [108.9, 14.9],
      [108.9, 16.3],
      [107.2, 16.3],
      [107.2, 14.9],
    ],
  ],
};

/** Bỏ địa giới và điểm dịch vụ của nguồn (đã có ranh giới xã và ghim riêng), giới hạn vùng hiện chữ. */
export function prepareStyle(style: StyleSpecification): StyleSpecification {
  const layers: StyleSpecification["layers"] = [];
  for (const layer of style.layers) {
    const source = "source-layer" in layer ? layer["source-layer"] : undefined;
    if (source === "boundary" || source === "poi") continue;
    if (layer.type !== "symbol") {
      layers.push(layer);
      continue;
    }
    const conditions: unknown[] = ["all", ["within", LABEL_AREA]];
    if (layer.filter) conditions.push(layer.filter);
    const layout = { ...layer.layout };
    const isNameLabel = JSON.stringify(layout["text-field"] ?? "").includes("name");
    if (isNameLabel) layout["text-field"] = ["coalesce", ["get", "name:vi"], ["get", "name"]];
    layers.push({ ...layer, layout, filter: conditions as FilterSpecification });
  }
  return { ...style, layers };
}
