"use client";
import L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

/** Đúng một vòng trái đất; phép chiếu bản đồ không vẽ được quá vĩ độ 85. */
const WORLD = L.latLngBounds([-85, -180], [85, 180]);

/** Không cho kéo hay thu nhỏ ra ngoài một vòng trái đất, để bản đồ không lặp lại. */
export default function WorldLimit({ minZoom }: { minZoom: number }) {
  const map = useMap();
  useEffect(() => {
    function limit() {
      // Mức nhỏ nhất mà khung nhìn vẫn nằm trọn trong một vòng, tùy kích thước màn hình.
      map.setMinZoom(Math.max(minZoom, map.getBoundsZoom(WORLD, true)));
    }
    map.options.maxBoundsViscosity = 1;
    map.setMaxBounds(WORLD);
    limit();
    map.on("resize", limit);
    return () => {
      map.off("resize", limit);
    };
  }, [map, minZoom]);
  return null;
}
