"use client";
import { useState } from "react";
import { Layers } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { CircleMarker, MapContainer, Popup } from "react-leaflet";
import { center } from "@/shared/lib/geo";
import { Base, type BaseKey } from "./base";

export type FloodPin = { id: string; lat: number; lng: number; body: string; when: string };

export default function FloodMap({ pins }: { pins: FloodPin[] }) {
  const t = useT();
  const [style, setStyle] = useState<BaseKey>("outdoors");
  return (
    <>
      <button
        type="button"
        className="bt-layer"
        onClick={() => setStyle(style === "satellite" ? "outdoors" : "satellite")}
      >
        <Layers size={16} aria-hidden="true" /> {style === "satellite" ? t("Bản đồ địa hình") : t("Ảnh vệ tinh")}
      </button>
      <MapContainer center={center} zoom={11} scrollWheelZoom={false}>
        <Base style={style} />
        {pins.map((pin) => (
          <CircleMarker
            key={pin.id}
            center={[pin.lat, pin.lng]}
            radius={9}
            pathOptions={{ color: "white", weight: 2, fillColor: "#1565c0", fillOpacity: 1 }}
          >
            <Popup>
              <strong>{pin.when}</strong>
              <div>{pin.body}</div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </>
  );
}
