"use client";
import { useEffect } from "react";
import { MapContainer, CircleMarker, useMapEvents } from "react-leaflet";
import { Base } from "./base";
import { center } from "@/lib/geo";
type Props = {
  point: [number, number] | null;
  change: (p: [number, number]) => void;
};
function Picker({ point, change }: Props) {
  const map = useMapEvents({
    click: (e) => change([e.latlng.lat, e.latlng.lng]),
  });
  useEffect(() => {
    if (point && !map.getBounds().contains(point)) map.panTo(point);
  }, [point, map]);
  return point ? (
    <CircleMarker
      center={point}
      radius={9}
      pathOptions={{ color: "white", fillColor: "#137458", fillOpacity: 1 }}
    />
  ) : null;
}
export default function LocationPickerMap(props: Props) {
  return (
    <MapContainer
      center={props.point || center}
      zoom={12}
      scrollWheelZoom={false}
    >
      <Base />
      <Picker {...props} />
    </MapContainer>
  );
}
