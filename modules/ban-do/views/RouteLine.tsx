"use client";
import { useEffect } from "react";
import { CircleMarker, Polyline, useMap } from "react-leaflet";
import type { Route } from "@/modules/ban-do/models/route";

/** Vẽ tuyến đường, chấm chỗ người xem đứng và canh bản đồ cho thấy trọn tuyến. */
export default function RouteLine({ route, bottomRoom = 0 }: { route: Route; bottomRoom?: number }) {
  const map = useMap();
  useEffect(() => {
    // bottomRoom: phần đáy bản đồ đang bị bảng thông tin che (điện thoại).
    const covered = Math.round(map.getSize().y * bottomRoom);
    map.fitBounds(route.line, { paddingTopLeft: [32, bottomRoom ? 140 : 64], paddingBottomRight: [32, 40 + covered] });
  }, [map, route, bottomRoom]);
  return (
    <>
      <Polyline positions={route.line} interactive={false} pathOptions={{ color: "#fff", weight: 8, opacity: 0.9 }} />
      <Polyline
        positions={route.line}
        interactive={false}
        attribution="Đường đi: OSRM"
        pathOptions={{ color: "#1a73e8", weight: 5 }}
      />
      <CircleMarker
        center={[route.from.lat, route.from.lng]}
        radius={7}
        interactive={false}
        pathOptions={{ color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 }}
      />
    </>
  );
}
