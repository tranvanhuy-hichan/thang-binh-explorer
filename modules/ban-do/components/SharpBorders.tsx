"use client";
import L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

/** Phần nội bộ của Leaflet: _reset tính lại và vẽ lại mọi đường theo mức phóng hiện tại. */
type RedrawableMap = L.Map & { _renderer?: { _reset(): void }; _animatingZoom?: boolean };

/*
 * Lúc đang phóng, Leaflet chỉ kéo giãn hình đã vẽ nên viền xã dày theo, phóng xong mới mảnh lại.
 * Vẽ lại ngay trong lúc phóng để viền giữ nguyên độ dày.
 */
export default function SharpBorders() {
  const map = useMap() as RedrawableMap;
  useEffect(() => {
    function redraw() {
      // Hiệu ứng phóng bằng CSS tự lo phần hình, vẽ lại giữa chừng sẽ bị lệch.
      if (!map._animatingZoom) map._renderer?._reset();
    }
    map.on("zoom", redraw);
    return () => {
      map.off("zoom", redraw);
    };
  }, [map]);
  return null;
}
