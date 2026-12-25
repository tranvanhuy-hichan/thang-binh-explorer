"use client";
import { useEffect, useState } from "react";
import { TileLayer } from "react-leaflet";
import { preconnect } from "react-dom";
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
const ESRI_HOST = "https://server.arcgisonline.com";
const ESRI = ESRI_HOST + "/ArcGIS/rest/services/";
/**
 * Mức sâu nhất ESRI còn có ảnh ở vùng này. Sâu hơn thì họ trả ô "Map data not yet available",
 * nên phải phóng to ô đã có. Ảnh vệ tinh đến 18, bản đồ vẽ (phố, địa hình) chỉ đến 17.
 */
const ESRI_SATELLITE_MAX_ZOOM = 18;
const ESRI_DRAWN_MAX_ZOOM = 17;
/**
 * Kiểu phố quen thuộc của OpenStreetMap, do cộng đồng OpenStreetMap Đức phục vụ (miễn phí, không cần khóa,
 * chỉ dành cho lưu lượng vừa phải). Dùng máy chủ này vì có mạng không phân giải được openstreetmap.org.
 */
const OSM_STREETS: Stage = {
  url: "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxNativeZoom: 19,
};
const ESRI_LAYER: Partial<Record<BaseKey, string>> = { satellite: "World_Imagery", outdoors: "World_Topo_Map" };
/** Nhớ rằng Mapbox đã từ chối (khóa hỏng hoặc hết hạn) để các bản đồ sau dùng thẳng nguồn dự phòng, khỏi chờ lỗi. */
let isMapboxBroken = false;
type Stage = { url: string; attribution: string; hd?: boolean; maxNativeZoom?: number };

/** Danh sách nguồn ảnh nền theo thứ tự ưu tiên; nguồn trước hỏng thì dùng nguồn sau. */
function stages(style: BaseKey): Stage[] {
  const def = baseStyles.find((b) => b.key === style) ?? baseStyles[0];
  const list: Stage[] = [];
  if (style === "map4d" && map4d) {
    list.push({ url: `https://rtile.map4d.vn/all/2d/{z}/{x}/{y}.png?key=${encodeURIComponent(map4d)}`, attribution: "© Map4D", hd: true });
  }
  if (mapbox && !isMapboxBroken) {
    list.push({
      url: `https://api.mapbox.com/styles/v1/mapbox/${def.mapbox}/tiles/512/{z}/{x}/{y}@2x?access_token=${mapbox}`,
      attribution: "© Mapbox © OpenStreetMap",
      hd: true,
    });
  }
  // Vệ tinh và địa hình lấy của ESRI; các kiểu còn lại là bản đồ phố, ESRI chỉ để dự phòng.
  if (!ESRI_LAYER[style]) list.push(OSM_STREETS);
  const layer = ESRI_LAYER[style] ?? "World_Street_Map";
  list.push({
    url: ESRI + layer + "/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles © Esri",
    maxNativeZoom: style === "satellite" ? ESRI_SATELLITE_MAX_ZOOM : ESRI_DRAWN_MAX_ZOOM,
  });
  return list;
}

export function Base({ style = "streets" }: { style?: BaseKey }) {
  const [fail, setFail] = useState(0),
    [, redraw] = useState(0);
  useEffect(() => setFail(0), [style]);
  const list = stages(style),
    stage = list[Math.min(fail, list.length - 1)];
  preconnect(new URL(stage.url).origin);
  return (
    <TileLayer
      key={stage.url}
      zIndex={1}
      keepBuffer={4}
      updateWhenZooming={false}
      updateInterval={120}
      maxZoom={19}
      {...(stage.hd ? { tileSize: 512, zoomOffset: -1 } : {})}
      {...(stage.maxNativeZoom ? { maxNativeZoom: stage.maxNativeZoom } : {})}
      url={stage.url}
      attribution={stage.attribution}
      eventHandlers={{
        tileerror: () => {
          // Không còn nguồn dự phòng thì giữ nguyên lớp nền, đừng để cả bản đồ trắng.
          if (fail + 1 >= list.length) return;
          if (stage.url.includes("api.mapbox.com")) {
            isMapboxBroken = true;
            redraw((v) => v + 1);
            return;
          }
          setFail((current) => (current === fail ? fail + 1 : current));
        },
      }}
    />
  );
}
