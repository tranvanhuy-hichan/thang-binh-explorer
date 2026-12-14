"use client";
import { MapContainer, CircleMarker } from "react-leaflet";
import { Base } from "./base";
export default function PlaceMiniMap({
  lat,
  lng,
}: {
  lat: number;
  lng: number;
}) {
  return (
    <MapContainer
      key={lat + "," + lng}
      center={[lat, lng]}
      zoom={14}
      scrollWheelZoom={false}
    >
      <Base />
      <CircleMarker
        center={[lat, lng]}
        radius={9}
        pathOptions={{
          color: "white",
          fillColor: "#15765c",
          fillOpacity: 1,
          weight: 3,
        }}
      />
    </MapContainer>
  );
}
