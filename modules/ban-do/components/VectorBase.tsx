"use client";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { prepareStyle } from "../vector-style";

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const ATTRIBUTION = "OpenFreeMap © OpenMapTiles © OpenStreetMap";
const MAX_ZOOM = 19;
/** Màn hình điện thoại thường 3 lần; vẽ tối đa 2 lần là đủ nét mà nhẹ hơn một nửa. */
const MAX_PIXEL_RATIO = 2;

/** Máy cũ hoặc trình duyệt tắt tăng tốc đồ họa thì không vẽ được nền vector. */
function canDrawVector() {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}

let request: Promise<StyleSpecification> | null = null;
/** Tải kiểu nền một lần cho mọi bản đồ; lỗi thì bỏ để lần sau tải lại. */
function loadStyle() {
  request ??= fetch(STYLE_URL)
    .then((response) => {
      if (!response.ok) throw new Error("style " + response.status);
      return response.json() as Promise<StyleSpecification>;
    })
    .then(prepareStyle)
    .catch((error) => {
      request = null;
      throw error;
    });
  return request;
}

/** Nền vector: máy người dùng tự vẽ nên nét ở mọi mức phóng. */
export default function VectorBase({ onFail }: { onFail: () => void }) {
  const map = useMap();
  useEffect(() => {
    // Lớp vector không tự đặt giới hạn phóng như lớp ảnh.
    if (map.options.maxZoom === undefined) map.setMaxZoom(MAX_ZOOM);
    let isGone = false;
    let layer: L.Layer | null = null;

    async function addLayer() {
      if (!canDrawVector()) throw new Error("WebGL không dùng được");
      // Thư viện nặng và cần window, nên chỉ tải khi có bản đồ.
      await import("@maplibre/maplibre-gl-leaflet");
      const style = await loadStyle();
      if (isGone) return;
      layer = L.maplibreGL({
        style,
        attributionControl: false,
        pixelRatio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO),
        // Không làm mờ dần chữ sau mỗi lần phóng, đỡ phải vẽ thêm khung hình.
        fadeDuration: 0,
        renderWorldCopies: false,
      }).addTo(map);
      map.attributionControl?.addAttribution(ATTRIBUTION);
    }

    addLayer().catch((error) => {
      console.error("Không tải được nền vector", error);
      if (!isGone) onFail();
    });

    return () => {
      isGone = true;
      if (!layer) return;
      layer.remove();
      map.attributionControl?.removeAttribution(ATTRIBUTION);
    };
  }, [map, onFail]);
  return null;
}
