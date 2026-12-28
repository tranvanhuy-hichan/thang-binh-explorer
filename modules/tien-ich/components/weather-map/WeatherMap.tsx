"use client";
import L from "leaflet";
import type { LatLng, Map as LeafletMap } from "leaflet";
import { useCallback, useEffect, useState } from "react";
import { MapContainer, Marker, ZoomControl, useMap } from "react-leaflet";
import { CloudOff, CloudRain, RotateCw, Thermometer, Wind } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { Base } from "@/modules/ban-do/components/base";
import { useBoundaries } from "@/modules/ban-do/components/Boundaries";
import SharpBorders from "@/modules/ban-do/components/SharpBorders";
import SmoothWheelZoom from "@/modules/ban-do/components/SmoothWheelZoom";
import MapCredits from "@/modules/ban-do/components/MapCredits";
import SiteMarkers from "@/modules/ban-do/components/SiteMarkers";
import { GRID_BOUNDS, currentFrame, sample, type WeatherGrid } from "@/modules/tien-ich/weather-grid";
import FieldLayer from "./FieldLayer";
import WindLayer from "./WindLayer";
import HomeButton from "./HomeButton";
import MyLocationButton from "./MyLocationButton";
import CommuneLayer from "./CommuneLayer";
import CityLabels from "./CityLabels";
import PointInfo from "./PointInfo";
import Timeline from "./Timeline";
import { LAYERS, legendGradient, type LayerKey } from "./layers";

const VIEW: [number, number] = [15.5, 110.5];
const ZOOM = 5.3;
const MY_DOT = L.divIcon({ className: "wm-me", iconSize: [16, 16] });

/**
 * Không cho thu nhỏ quá mức vùng có dữ liệu lấp kín khung.
 * Bản đồ nằm trong tab có thể bị ẩn, hiện lại phải đo lại cỡ.
 */
function FitData() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      const { x, y } = map.getSize();
      if (!x || !y) return;
      map.setMinZoom(map.getBoundsZoom(GRID_BOUNDS, true));
      // Đổi mức thu nhỏ không tự kéo khung nhìn về trong vùng dữ liệu.
      map.panInsideBounds(GRID_BOUNDS, { animate: false });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function useWeatherGrid() {
  const [grid, setGrid] = useState<WeatherGrid | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const response = await fetch("/api/weather-grid", { signal: controller.signal });
      if (!response.ok) throw new Error("weather-grid " + response.status);
      setGrid((await response.json()).data);
    }
    setHasFailed(false);
    load().catch(() => {
      if (!controller.signal.aborted) setHasFailed(true);
    });
    return () => controller.abort();
  }, [attempt]);
  return { grid, hasFailed, retry: () => setAttempt((n) => n + 1) };
}

const SUFFIX: Record<LayerKey, string> = { wind: " km/h", rain: " mm", temperature: "°" };

const ICONS = { wind: Wind, rain: CloudRain, temperature: Thermometer };

export default function WeatherMap() {
  const t = useT();
  const { grid, hasFailed, retry } = useWeatherGrid();
  const [layer, setLayer] = useState<LayerKey>("temperature");
  const [picked, setPicked] = useState<number | null>(null);
  const [isPlaying, setPlaying] = useState(false);
  const [picking, setPicking] = useState<LatLng | null>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [me, setMe] = useState<LatLng | null>(null);
  const communes = useBoundaries("new");
  const change = useCallback((next: number) => setPicked(next), []);
  const first = grid ? currentFrame(grid.times, Date.now()) : 0;
  const frame = picked ?? first;
  const values = { rain: grid?.rain, wind: grid?.speed, temperature: grid?.temperature }[layer]?.[frame];
  const read = (lat: number, lng: number) => {
    const value = values ? sample(values, lat, lng) : null;
    if (value === null) return "";
    return Math.round(value) + SUFFIX[layer];
  };
  const { stops, unit } = LAYERS[layer];

  return (
    <div className="wm">
      <MapContainer
        ref={setMap}
        center={VIEW}
        zoom={ZOOM}
        maxZoom={13}
        zoomSnap={0}
        scrollWheelZoom={false}
        zoomControl={false}
        maxBounds={GRID_BOUNDS}
        maxBoundsViscosity={1}
      >
        <Base />
        <FitData />
        <SmoothWheelZoom />
        <SharpBorders />
        <MapCredits />
        <ZoomControl position="bottomleft" />
        <SiteMarkers />
        {values && <FieldLayer layer={layer} values={values} />}
        {grid && <WindLayer speed={grid.speed[frame]} direction={grid.direction[frame]} />}
        <CommuneLayer data={communes} layer={layer} time={grid?.times[frame]} onPick={setPicking} />
        {me && <Marker position={me} icon={MY_DOT} eventHandlers={{ click: () => setPicking(me) }} />}
        <CityLabels read={read} />
        <PointInfo at={picking} onPick={setPicking} time={grid?.times[frame]} communes={communes} />
      </MapContainer>
      <div className="wm-side">
        {/* Không có dữ liệu thì đổi lớp cũng không thấy gì, nên ẩn luôn. */}
        {!hasFailed && (
          <div className="wm-layers sec-tabs" role="group" aria-label={t("Lớp bản đồ")}>
            {(Object.keys(LAYERS) as LayerKey[]).map((key) => {
              const Icon = ICONS[key];
              return (
                <button type="button" key={key} aria-pressed={layer === key} onClick={() => setLayer(key)}>
                  <Icon size={16} aria-hidden="true" />
                  <span>{t(LAYERS[key].label)}</span>
                </button>
              );
            })}
          </div>
        )}
        {map && communes && <HomeButton map={map} communes={communes} />}
        {map && <MyLocationButton map={map} onFound={setMe} onArrive={setPicking} />}
      </div>
      <div className="wm-bottom">
        {grid && (
          <div className="wm-legend">
            <span>{stops[0][0]}</span>
            <i style={{ background: legendGradient(layer) }} />
            <span>
              {stops[stops.length - 1][0]} {unit}
            </span>
          </div>
        )}
        {!grid && !hasFailed && <p className="wm-state">{t("Đang tải dự báo…")}</p>}
        {hasFailed && (
          <div className="wm-offline" role="alert">
            <CloudOff size={28} aria-hidden="true" />
            <p>
              <strong>{t("Dự báo đang tạm gián đoạn")}</strong>
              <span>{t("Bạn thử lại sau ít phút nhé.")}</span>
            </p>
            <button type="button" onClick={retry}>
              <RotateCw size={16} aria-hidden="true" />
              {t("Tải lại")}
            </button>
          </div>
        )}
        {grid && (
          <Timeline
            times={grid.times}
            first={first}
            frame={frame}
            isPlaying={isPlaying}
            onChange={change}
            onPlay={setPlaying}
          />
        )}
      </div>
    </div>
  );
}
