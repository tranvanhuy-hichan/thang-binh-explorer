"use client";
import { MapContainer, CircleMarker } from "react-leaflet";
import { Base } from "./base";
export default function PlaceMiniMap({
  lat,
  lng,
  approximate = false,
}: {
  lat: number;
  lng: number;
  approximate?: boolean;
}) {
  return (
    <MapContainer
      key={lat + "," + lng}
      center={[lat, lng]}
      zoom={approximate ? 12 : 14}
      scrollWheelZoom={false}
    >
      <Base />
      <CircleMarker
        center={[lat, lng]}
        radius={approximate ? 15 : 9}
        pathOptions={approximate ? {
          color: "#15765c",
          dashArray: "3 4",
          fillColor: "#15765c",
          fillOpacity: 0.17,
          weight: 2,
        } : {
          color: "white",
          fillColor: "#15765c",
          fillOpacity: 1,
          weight: 3,
        }}
      />
    </MapContainer>
  );
}
