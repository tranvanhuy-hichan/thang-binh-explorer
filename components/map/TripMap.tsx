"use client";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup } from "react-leaflet";
import { Base } from "./base";

export type Stop = { name: string; lat: number; lng: number };

const pin = (n: number) =>
  L.divIcon({ className: "trip-pin", html: `<span>${n}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

export default function TripMap({ stops }: { stops: Stop[] }) {
  const points = stops.map((s) => [s.lat, s.lng] as [number, number]);
  return (
    <MapContainer
      key={points.join("|")}
      bounds={L.latLngBounds(points).pad(0.25)}
      scrollWheelZoom={false}
    >
      <Base style="streets" />
      <Polyline positions={points} pathOptions={{ color: "#15765c", weight: 3, dashArray: "6 8" }} />
      {stops.map((s, i) => (
        <Marker key={i} position={[s.lat, s.lng]} icon={pin(i + 1)} title={`${i + 1}. ${s.name}`}>
          <Popup>{i + 1}. {s.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
