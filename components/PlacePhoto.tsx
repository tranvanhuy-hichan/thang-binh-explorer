"use client";
import { useT } from "@/lib/i18n/client";
import { useEffect, useRef, useState } from "react";
import { categories } from "@/lib/categories";
import type { Place } from "@/types/database";

import { photo as sized } from "@/lib/img";

/** Ảnh đã tải trong phiên này: hiện thẳng, không mờ dần lại khi quay về. */
const seen = new Set<string>();
const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

/** Ảnh vệ tinh đúng vị trí (Mapbox Static Images), dùng khi địa điểm chưa có ảnh chụp. */
export function satelliteURL(
  p: Pick<Place, "lat" | "lng" | "location_precision">,
  w = 640,
  h = 420,
) {
  if (!token) return "";
  const area = p.location_precision === "area";
  const pin = area ? "" : `pin-l+c8202f(${p.lng},${p.lat})/`;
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
  const t = useT();
  
  const [failed, setFailed] = useState("");
  const imgRef = useRef<HTMLImageElement>(null);

  const photo = src ?? place.images[0];
  const url = photo ? sized(photo, size ? 1200 : 640) : satelliteURL(place, ...(size ?? [640, 420]));
  const [loaded, setLoaded] = useState(() => (seen.has(url) ? url : ""));
  const known = seen.has(url);
  const done = () => {
    seen.add(url);
    setLoaded(url);
  };
  const c = categories[place.category];
  const Icon = c.icon;

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !url) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        seen.add(url);
        setLoaded(url);
      } else {
        setFailed(url);
      }
    }
  }, [url]);

  if (!url || url === failed) {
    return (
      <div
        className="photo-fallback"
        style={{ color: c.color, background: c.soft }}
      >
        <Icon size={34} />
      </div>
    );
  }

  const isLoaded = loaded === url;

  return (
    <div className={`photo-wrap${isLoaded ? " is-loaded" : " sk-shimmer"}`}>
      <img
        ref={imgRef}
        className="place-photo"
        alt={photo ? place.name : t("Ảnh vệ tinh khu vực ") + place.name}
        src={url}
        loading={known ? "eager" : "lazy"}
        decoding={known ? "sync" : "async"}
        onLoad={done}
        onError={() => setFailed(url)}
      />
    </div>
  );
}
