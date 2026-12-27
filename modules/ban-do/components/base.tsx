"use client";
import { useCallback, useState } from "react";
import { TileLayer } from "react-leaflet";
import { preconnect } from "react-dom";
import L from "leaflet";
import VectorRoads, { VECTOR_ROADS_ZOOM } from "./VectorRoads";
import VectorBase from "./VectorBase";

export type BaseKey = "outdoors" | "satellite";
/** Ảnh xem trước nền vệ tinh: một ô của chính nền đó, ở khu Hà Lam. */
const SATELLITE_PREVIEW =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/14/7466/13123";
export const baseStyles: { key: BaseKey; label: string; preview: string }[] = [
  { key: "outdoors", label: "Địa hình", preview: "/images/basemap-outdoors.png" },
  { key: "satellite", label: "Vệ tinh", preview: SATELLITE_PREVIEW },
];

/*
 * Nền ảnh dùng ESRI, nền địa hình dùng vector đã lọc chữ (xem vector-style.ts): bản đồ phố dựng
 * sẵn của OpenStreetMap và Mapbox ghi tên đơn vị hành chính Trung Quốc đặt ở Hoàng Sa, Trường Sa.
 */
const ESRI_HOST = "https://server.arcgisonline.com";
const ESRI = ESRI_HOST + "/ArcGIS/rest/services/";
const tiles = (layer: string) => ESRI + layer + "/MapServer/tile/{z}/{y}/{x}";
/** Nền địa hình dạng ảnh, chỉ dùng khi không vẽ được nền vector. */
const TOPO_MAX_NATIVE_ZOOM = 17;
/** Mức sâu nhất ESRI còn có ảnh ở vùng này. Sâu hơn thì họ trả ô "Map data not yet available". */
const SATELLITE_MAX_NATIVE_ZOOM = 18;
/** Lớp đường trong suốt. Chỉ dùng ở mức xa, đúng độ phân giải gốc để không mờ. */
const ROADS_URL = tiles("Reference/World_Transportation");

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
  if (style === "outdoors") return <Outdoors />;
  return <Satellite roads={roads} />;
}

/** Nền vector; máy không vẽ được hoặc nguồn lỗi thì quay về nền ảnh. */
function Outdoors() {
  const [hasFailed, setHasFailed] = useState(false);
  const fail = useCallback(() => setHasFailed(true), []);
  if (!hasFailed) return <VectorBase onFail={fail} />;
  return (
    <TileLayer
      noWrap
      crossOrigin="anonymous"
      {...sharpZoom(19, TOPO_MAX_NATIVE_ZOOM)}
      url={tiles("World_Topo_Map")}
      attribution="Tiles © Esri"
    />
  );
}

function Satellite({ roads }: { roads: boolean }) {
  preconnect(ESRI_HOST, { crossOrigin: "anonymous" });
  return (
    <>
      <TileLayer
        noWrap
        crossOrigin="anonymous"
        zIndex={1}
        keepBuffer={4}
        updateWhenZooming={false}
        updateInterval={120}
        {...sharpZoom(19, SATELLITE_MAX_NATIVE_ZOOM)}
        url={tiles("World_Imagery")}
        attribution="Tiles © Esri"
      />
      {roads && (
        <>
          <TileLayer
            noWrap
            crossOrigin="anonymous"
            url={ROADS_URL}
            zIndex={2}
            updateWhenZooming={false}
            // Trừ nửa mức: tắt đúng lúc lớp vector bật (Leaflet làm tròn mức phóng), không hở khoảng nào.
            {...sharpZoom(VECTOR_ROADS_ZOOM - 0.5, 19)}
            opacity={0.85}
          />
          <VectorRoads />
        </>
      )}
    </>
  );
}
