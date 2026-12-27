"use client";
import L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

/** Phần nội bộ của Leaflet: _reset tính lại và vẽ lại mọi đường theo mức phóng hiện tại. */
type Renderer = { _reset(): void };
type RedrawableMap = L.Map & {
  _renderer?: Renderer;
  /** Mỗi lớp riêng (pane) có bộ vẽ riêng, ví dụ chấm vị trí của tôi. */
  _paneRenderers?: Record<string, Renderer | false>;
  _animatingZoom?: boolean;
};

/*
 * Lúc đang phóng, Leaflet chỉ kéo giãn hình đã vẽ nên viền xã và chấm vị trí phình theo, phóng
 * xong mới nhỏ lại. Vẽ lại ngay trong lúc phóng để giữ nguyên kích cỡ.
 */
export default function SharpBorders() {
  const map = useMap() as RedrawableMap;
  useEffect(() => {
    function redraw() {
      // Hiệu ứng phóng bằng CSS tự lo phần hình, vẽ lại giữa chừng sẽ bị lệch.
      if (map._animatingZoom) return;
      map._renderer?._reset();
      for (const renderer of Object.values(map._paneRenderers ?? {})) {
        if (renderer) renderer._reset();
      }
    }
    map.on("zoom", redraw);
    return () => {
      map.off("zoom", redraw);
    };
  }, [map]);
  return null;
}
