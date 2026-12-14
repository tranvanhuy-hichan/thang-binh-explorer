"use client";
import { useState } from "react";
import { categories } from "@/lib/categories";
import type { Place } from "@/types/database";
const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
/** Ảnh vệ tinh đúng vị trí (Mapbox Static Images), dùng khi địa điểm chưa có ảnh chụp. */
export function satelliteURL(p: Pick<Place, "lat" | "lng" | "location_precision">, w = 640, h = 420) {
  if (!token) return "";
  const area = p.location_precision === "area",
    pin = area ? "" : `pin-l+c8202f(${p.lng},${p.lat})/`;
  return `https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/static/${pin}${p.lng},${p.lat},${area ? 13.5 : 16},0/${w}x${h}@2x?access_token=${token}&logo=false&attribution=false`;
}
export default function PlacePhoto({
  place,
  src,
  size,
}: {
  place: Place;
  src?: string;
  size?: [number, number];
}) {
  const [failed, setFailed] = useState("");
  const photo = src ?? place.images[0],
    url = photo || satelliteURL(place, ...(size ?? [640, 420])),
    c = categories[place.category],
    Icon = c.icon;
  return url && url !== failed ? (
    <img
      className="place-photo"
      alt={photo ? place.name : "Ảnh vệ tinh khu vực " + place.name}
      src={url}
      loading="lazy"
      onError={() => setFailed(url)}
    />
  ) : (
    <div
      className="photo-fallback"
      style={{ color: c.color, background: c.soft }}
    >
      <Icon size={34} />
    </div>
  );
}
