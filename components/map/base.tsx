"use client";
import { useSite } from "@/lib/site-context";
import { useEffect, useState } from "react";
import { ImageOverlay, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import bounds from "@/lib/map-bounds.json";
const region = L.latLngBounds(bounds as L.LatLngTuple[]);
const mapbox = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const map4d = process.env.NEXT_PUBLIC_MAP4D_KEY;
export type BaseKey = "streets" | "map4d" | "satellite" | "outdoors" | "light" | "dark";
export const baseStyles: {
  key: BaseKey;
  label: string;
  mapbox: string;
  needsToken: boolean;
  needsMap4d?: boolean;
}[] = [
  { key: "streets", label: "Phố", mapbox: "streets-v12", needsToken: false },
  { key: "map4d", label: "Map4D", mapbox: "streets-v12", needsToken: false, needsMap4d: true },
  { key: "satellite", label: "Vệ tinh", mapbox: "satellite-streets-v12", needsToken: false },
  { key: "outdoors", label: "Địa hình", mapbox: "outdoors-v12", needsToken: true },
  { key: "light", label: "Sáng", mapbox: "light-v11", needsToken: true },
  { key: "dark", label: "Tối", mapbox: "dark-v11", needsToken: true },
];
export const availableBases = () =>
  baseStyles.filter(
    (b) => (b.needsMap4d ? Boolean(map4d) : mapbox || !b.needsToken),
  );
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
type Stage = { url: string; attribution: string; hd?: boolean };
function stages(style: BaseKey): Stage[] {
  const def = baseStyles.find((b) => b.key === style) ?? baseStyles[0];
  const esri: Stage =
    style === "satellite"
      ? { url: ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles © Esri" }
      : { url: ESRI + "World_Street_Map/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles © Esri" };
  const street: Stage[] = mapbox
    ? [
        {
          url: `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${mapbox}`,
          attribution: "© Mapbox © OpenStreetMap",
          hd: true,
        },
      ]
    : [{ url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: "" }];
  if (style === "map4d" && map4d)
    return [
      {
        url: `https://rtile.map4d.vn/all/2d/{z}/{x}/{y}.png?key=${encodeURIComponent(map4d)}`,
        attribution: "© Map4D",
        hd: true,
      },
      ...street,
    ];
  if (mapbox)
    return [
      {
        url: `https://api.mapbox.com/styles/v1/mapbox/${def.mapbox}/tiles/512/{z}/{x}/{y}@2x?access_token=${mapbox}`,
        attribution: "© Mapbox © OpenStreetMap",
        hd: true,
      },
      esri,
    ];
  if (style === "satellite") return [esri];
  return [
    { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: "" },
    esri,
  ];
}
export function Base({ style = "satellite" }: { style?: BaseKey }) {
  const regionImage = useSite().images.region?.image;
  const [fail, setFail] = useState(0),
    [, update] = useState(0);
  useEffect(() => setFail(0), [style]);
  const map = useMapEvents({
    moveend: () => update((v) => v + 1),
    resize: () => update((v) => v + 1),
  });
  // Ảnh nền cục bộ chỉ khớp kiểu "Đường phố".
  const local =
    style === "streets" &&
    map.getZoom() >= 11 &&
    map.getZoom() <= 13 &&
    region.contains(map.getBounds());
  const list = stages(style),
    stage = list[fail];
  return (
    <>
      {regionImage && <ImageOverlay
        url={regionImage ?? ""}
        bounds={region}
        pane="tilePane"
        zIndex={0}
        opacity={style === "streets" ? 1 : 0}
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://openfreemap.org">OpenFreeMap</a>'
      />}
      {!local && stage && (
        <TileLayer
          key={style + fail}
          zIndex={1}
          keepBuffer={4}
          updateWhenZooming={false}
          updateInterval={120}
          {...(stage.hd ? { tileSize: 512, zoomOffset: -1, maxZoom: 19 } : {})}
          url={stage.url}
          attribution={stage.attribution}
          eventHandlers={{ tileerror: () => setFail((current) => current === fail ? fail + 1 : current) }}
        />
      )}
    </>
  );
}
