"use client";
import L from "leaflet";
import { MapContainer, Marker, ScaleControl } from "react-leaflet";
import { Layers, Navigation2 } from "lucide-react";
import type { Office } from "@/modules/cam-nang/queries";
import { categories } from "@/modules/dia-diem/categories";
import { useBaseMap } from "@/modules/ban-do/hooks/use-base-map";
import { MOBILE_MAP_QUERY, OVERVIEW_CENTER, overviewZoom } from "@/modules/ban-do/map-view";
import type { Route } from "@/modules/ban-do/route";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";
import { Base } from "./base";
import Boundaries, { useBoundaries } from "./Boundaries";
import BoundaryControl, { type LayersState } from "./BoundaryControl";
import Camera from "./Camera";
import { OfficeLayer } from "./OfficeLayer";
import MapCredits from "./MapCredits";
import PlacePins from "./PlacePins";
import SharpBorders from "./SharpBorders";
import WorldLimit from "./WorldLimit";
import RouteLine from "./RouteLine";
import SiteMarkers from "./SiteMarkers";
import SmoothWheelZoom from "./SmoothWheelZoom";

type Props = {
  /** Đường đi đang xem, từ chỗ người dùng tới điểm đã chọn. */
  route?: Route | null;
  offices: Office[];
  officeMode: boolean;
  places: Place[];
  area: string;
  selected: Place | null;
  onSelect: (p: Place) => void;
  selectedOffices: Office[];
  onSelectOffices: (offices: Office[]) => void;
  onClearSelection: () => void;
  selectionRevision: number;
  layers: LayersState;
  setLayers: (x: LayersState) => void;
  /** Chọn từ danh sách: chỉ còn ghim của mục đang chọn. */
  isFocused: boolean;
};
/** Thu nhỏ được tới mức thấy cả thế giới; không giới hạn vùng kéo bản đồ. */
const MIN_ZOOM = 3;

export default function ThangBinhMap({
  places,
  area,
  selected,
  onSelect,
  selectedOffices,
  onSelectOffices,
  onClearSelection,
  selectionRevision,
  layers,
  setLayers,
  offices,
  officeMode,
  route,
  isFocused,
}: Props) {
  const t = useT();

  const { base, hasRoads, pickBase, pickRoads } = useBaseMap();
  const currentBoundaries = useBoundaries("new");
  const oldBoundaries = useBoundaries("old", layers.old);
  const focusedPlaces = selected ? [selected] : [];
  const shownPlaces = isFocused ? focusedPlaces : places;
  return (
    <div className="map-frame">
      <MapContainer
        center={OVERVIEW_CENTER}
        zoom={overviewZoom()}
        zoomControl={false}
        minZoom={MIN_ZOOM}
        maxZoom={19}
        scrollWheelZoom={false}
        zoomSnap={0}
        zoomAnimationThreshold={6}
        bounceAtZoomLimits={false}
      >
        <Base style={base} roads={hasRoads} />
        <SmoothWheelZoom />
        <SharpBorders />
        <WorldLimit minZoom={MIN_ZOOM} />
        <MapCredits />
        <Marker
          position={[15.752, 108.503]}
          interactive={false}
          keyboard={false}
          icon={L.divIcon({
            className: "sea-label",
            html: t("Biển Đông"),
            iconSize: [110, 25],
          })}
        />
        <Camera
          selected={selected}
          selectedOffices={selectedOffices}
          selectionRevision={selectionRevision}
          onClearSelection={onClearSelection}
          area={area}
          boundaries={currentBoundaries}
        />
        <OfficeLayer
          rows={offices}
          focus={officeMode && !area}
          onSelect={onSelectOffices}
          selected={selectedOffices}
          visibleOnly={isFocused ? selectedOffices : undefined}
        />
        <SiteMarkers />
        <ScaleControl position="bottomleft" imperial={false} />
        {layers.current && <Boundaries kind="new" data={currentBoundaries} isFilled={layers.fill} />}
        {layers.old && <Boundaries kind="old" data={oldBoundaries} isFilled={layers.fill} />}
        <PlacePins places={shownPlaces} selectedId={selected?.id} onSelect={onSelect} />
        {route && <RouteLine route={route} bottomRoom={matchMedia(MOBILE_MAP_QUERY).matches ? 0.5 : 0} />}
      </MapContainer>
      <div className="map-title panel">
        <span className="map-dot" /> {area ? t("Xã {area}", { area }) : t("Bản đồ Thăng Bình")}
      </div>
      <BoundaryControl
        layers={layers}
        change={setLayers}
        base={base}
        setBase={pickBase}
        roads={hasRoads}
        setRoads={pickRoads}
      />
      <div className="north">
        <b>N</b>
        <Navigation2 size={25} fill="currentColor" />
      </div>
      <div className="legend panel">
        <span>
          <Layers size={14} />
          {t("Chú giải")}
        </span>
        {Object.values(categories).map((c) => (
          <span key={c.label}>
            <i style={{ background: c.color }} />
            {t(c.label)}
          </span>
        ))}
      </div>
    </div>
  );
}
