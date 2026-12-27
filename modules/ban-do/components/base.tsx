"use client";
import { TileLayer } from "react-leaflet";
import { preconnect } from "react-dom";
import L from "leaflet";
import VectorRoads, { VECTOR_ROADS_ZOOM } from "./VectorRoads";

export type BaseKey = "outdoors" | "satellite";
/** Ảnh xem trước: một ô của chính nền đó, ở khu Hà Lam. */
const preview = (layer: string) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/${layer}/MapServer/tile/14/7466/13123`;
export const baseStyles: { key: BaseKey; label: string; preview: string }[] = [
  { key: "outdoors", label: "Địa hình", preview: preview("World_Topo_Map") },
  { key: "satellite", label: "Vệ tinh", preview: preview("World_Imagery") },
];

/*
 * Chỉ dùng nền của ESRI: bản đồ phố của OpenStreetMap và Mapbox ghi tên đơn vị hành chính
 * Trung Quốc đặt ở Hoàng Sa, Trường Sa.
 */
const ESRI_HOST = "https://server.arcgisonline.com";
const ESRI = ESRI_HOST + "/ArcGIS/rest/services/";
const tiles = (layer: string) => ESRI + layer + "/MapServer/tile/{z}/{y}/{x}";
/** Mức sâu nhất ESRI còn có ảnh ở vùng này. Sâu hơn thì họ trả ô "Map data not yet available". */
const LAYERS: Record<BaseKey, { url: string; maxNativeZoom: number }> = {
  outdoors: { url: tiles("World_Topo_Map"), maxNativeZoom: 17 },
  satellite: { url: tiles("World_Imagery"), maxNativeZoom: 18 },
};
/** Lớp đường trong suốt. Chỉ dùng ở mức xa, đúng độ phân giải gốc để không mờ. */
const ROADS_URL = tiles("Reference/World_Transportation");

/*
 * Đường của nền địa hình ESRI mờ và lệch, nên khi phóng gần quanh Thăng Bình thì lấy ảnh đường của
 * OpenStreetMap (máy chủ của cộng đồng Đức). Chỉ giới hạn trong đất liền quanh đây: ngoài biển
 * đảo nguồn này ghi tên Trung Quốc đặt.
 */
const LOCAL_STREETS_URL = "https://tile.openstreetmap.de/{z}/{x}/{y}.png";
const LOCAL_AREA: [[number, number], [number, number]] = [
  [15.3, 107.9],
  [16.1, 108.75],
];
const LOCAL_STREETS_ZOOM = 15;

/*
 * Màn hình mật độ cao: detectRetina lấy ảnh sâu hơn một mức cho nét. Leaflet tự trừ 1 vào maxZoom
 * nhưng không trừ maxNativeZoom, nên phải bù cả hai để không xin quá mức nguồn ảnh có.
 */
const RETINA_STEP = L.Browser.retina ? 1 : 0;
const sharpZoom = (maxZoom: number, maxNativeZoom: number) => ({
  detectRetina: true,
  maxZoom: maxZoom + RETINA_STEP,
  maxNativeZoom: maxNativeZoom - RETINA_STEP,
});

export function Base({ style = "outdoors", roads = true }: { style?: BaseKey; roads?: boolean }) {
  const layer = LAYERS[style];
  preconnect(ESRI_HOST, { crossOrigin: "anonymous" });
  return (
    <>
      <TileLayer
        crossOrigin="anonymous"
        key={style}
        zIndex={1}
        keepBuffer={4}
        updateWhenZooming={false}
        updateInterval={120}
        {...sharpZoom(19, layer.maxNativeZoom)}
        url={layer.url}
        attribution="Tiles © Esri"
      />
      {roads && (
        <>
          <TileLayer
            crossOrigin="anonymous"
            key={"roads-" + style}
            url={ROADS_URL}
            zIndex={2}
            updateWhenZooming={false}
            // Trừ nửa mức: tắt đúng lúc lớp phóng gần bật (Leaflet làm tròn mức phóng), không hở khoảng nào.
            {...sharpZoom((style === "satellite" ? VECTOR_ROADS_ZOOM : LOCAL_STREETS_ZOOM) - 0.5, 19)}
            opacity={0.85}
          />
          {style === "satellite" && <VectorRoads />}
          {style === "outdoors" && (
            <TileLayer
              crossOrigin="anonymous"
              url={LOCAL_STREETS_URL}
              bounds={LOCAL_AREA}
              zIndex={3}
              updateWhenZooming={false}
              minZoom={LOCAL_STREETS_ZOOM}
              {...sharpZoom(19, 19)}
              attribution="© OpenStreetMap"
            />
          )}
        </>
      )}
    </>
  );
}
