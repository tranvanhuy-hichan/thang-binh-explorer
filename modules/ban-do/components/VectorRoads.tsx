"use client";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

/*
 * Lớp đường dạng ảnh của ESRI mờ và lệch khi phóng gần, nên từ mức này trở đi vẽ đường
 * bằng nét vector. Dữ liệu là đường OpenStreetMap trong địa bàn Thăng Bình.
 */
export const VECTOR_ROADS_ZOOM = 16;
const DATA_URL = "/data/thang_binh_roads.json";
const PANE = "roads";
/** Độ dày đường nhỏ và đường lớn, phóng càng gần càng dày như đường ngoài thực tế. */
function widths(zoom: number) {
  if (zoom >= 18) return { minor: 8, major: 15 };
  if (zoom >= 17) return { minor: 6, major: 11 };
  return { minor: 4, major: 8 };
}
type Roads = { major: [number, number][][]; minor: [number, number][][] };

let request: Promise<Roads> | null = null;
/** Tải một lần cho mọi bản đồ; lỗi thì bỏ để lần sau tải lại. */
function loadRoads() {
  request ??= fetch(DATA_URL)
    .then((response) => {
      if (!response.ok) throw new Error("roads " + response.status);
      return response.json() as Promise<Roads>;
    })
    .catch((error) => {
      request = null;
      throw error;
    });
  return request;
}

export default function VectorRoads() {
  const map = useMap();
  useEffect(() => {
    let isGone = false;
    let group: L.LayerGroup | null = null;
    let lines: { minor: L.Polyline; major: L.Polyline } | null = null;
    let isLoading = false;
    if (!map.getPane(PANE)) {
      const pane = map.createPane(PANE);
      pane.style.zIndex = "250"; // trên ảnh nền, dưới ranh giới và ghim
      pane.style.pointerEvents = "none";
    }

    function build(roads: Roads) {
      const renderer = L.canvas({ pane: PANE, padding: 0.3 });
      const line = (points: Roads["major"], color: string) =>
        L.polyline(points, { renderer, color, opacity: 0.85, interactive: false, attribution: "© OpenStreetMap" });
      lines = { minor: line(roads.minor, "#ffe9a8"), major: line(roads.major, "#ff8a4c") };
      return L.layerGroup([lines.minor, lines.major]);
    }

    function update() {
      const isClose = Math.round(map.getZoom()) >= VECTOR_ROADS_ZOOM;
      if (!isClose) {
        group?.remove();
        return;
      }
      if (group && lines) {
        const width = widths(Math.round(map.getZoom()));
        lines.minor.setStyle({ weight: width.minor });
        lines.major.setStyle({ weight: width.major });
        group.addTo(map);
        return;
      }
      if (isLoading) return;
      isLoading = true;
      loadRoads()
        .then((roads) => {
          if (isGone) return;
          group = build(roads);
          update();
        })
        .catch(() => {}) // không tải được thì vẫn còn ảnh vệ tinh
        .finally(() => {
          isLoading = false;
        });
    }

    map.on("zoomend", update);
    map.whenReady(update);
    return () => {
      isGone = true;
      map.off("zoomend", update);
      group?.remove();
    };
  }, [map]);
  return null;
}
