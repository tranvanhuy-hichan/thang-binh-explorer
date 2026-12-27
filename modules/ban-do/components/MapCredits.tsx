"use client";
import L from "leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";

// Chữ "Leaflet" kèm cờ là quảng bá của thư viện, không bắt buộc ghi.
L.Control.Attribution.prototype.options.prefix = false;

/*
 * Ghi nguồn dữ liệu bản đồ là điều kiện giấy phép (OpenStreetMap, OpenMapTiles) nên không xóa được.
 * Ở đây thu lại thành nút chữ i, bấm vào mới hiện đủ (xem .tb-map-explorer trong CSS).
 */
export default function MapCredits() {
  const map = useMap();
  useEffect(() => {
    const element = map.attributionControl?.getContainer();
    if (!element) return;
    element.tabIndex = 0;
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", "© OpenStreetMap, OpenMapTiles, OpenFreeMap");

    const toggle = () => element.classList.toggle("is-open");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter") toggle();
    };
    element.addEventListener("click", toggle);
    element.addEventListener("keydown", onKey);
    return () => {
      element.removeEventListener("click", toggle);
      element.removeEventListener("keydown", onKey);
    };
  }, [map]);
  return null;
}
