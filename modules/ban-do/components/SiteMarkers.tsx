"use client";
import { useState } from "react";
import { Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { Flag } from "lucide-react";
import { useSite } from "@/shared/content/site-context";
import type { MapMarker } from "@/shared/content/site";

/** Thu nhỏ hơn mức này thì hàng trăm đảo, đá đè lên nhau, chỉ còn tên quần đảo. */
const DETAIL_ZOOM = 8;

function markerIcon({ name, view }: MapMarker) {
  const isMajor = view === "always";
  return L.divIcon({
    className: "site-marker" + (isMajor ? " is-major" : ""),
    iconSize: [24, 24],
    iconAnchor: isMajor ? [5, 21] : [4, 12],
    html: renderToStaticMarkup(
      <>
        {isMajor ? <Flag size={22} color="#c1121f" fill="#e11d2e" /> : <i />}
        <b>{name}</b>
      </>,
    ),
  });
}

/** Ghim địa danh do quản trị đặt. */
export default function SiteMarkers() {
  const { markers } = useSite();
  const [zoom, setZoom] = useState<number | null>(null);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const isClose = (zoom ?? map.getZoom()) >= DETAIL_ZOOM;
  const shown = markers.filter((marker) => marker.view === "always" || isClose);
  return shown.map((marker) => (
    <Marker
      key={marker.name + marker.lat + marker.lng}
      position={[marker.lat, marker.lng]}
      interactive={false}
      keyboard={false}
      icon={markerIcon(marker)}
    />
  ));
}
