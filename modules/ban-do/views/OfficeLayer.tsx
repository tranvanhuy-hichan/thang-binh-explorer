"use client";
import { useT } from "@/shared/i18n/client";
import L from "leaflet";
import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, GeoJSON, useMap } from "react-leaflet";
import type { FeatureCollection } from "geojson";
import type { Office } from "@/modules/cam-nang/models/guide.model";
import { center } from "@/shared/lib/geo";
import { Base } from "./base";
import { isPinZoom } from "./pin-zoom";
import { createPinCard } from "./pin-card";
import { renderToStaticMarkup } from "react-dom/server";
import { Landmark, FileText, Flag, Users, ShieldCheck, Star, MapPin } from "lucide-react";

/** Biểu tượng và màu theo loại cơ quan. */
const KIND: Record<string, { Icon: typeof Landmark; color: string }> = {
  UBND: { Icon: Landmark, color: "#c8202f" },
  HCC: { Icon: FileText, color: "#0f766e" },
  ĐU: { Icon: Flag, color: "#b91c1c" },
  HĐND: { Icon: Users, color: "#1d4ed8" },
  CA: { Icon: ShieldCheck, color: "#15803d" },
  BCHQS: { Icon: Star, color: "#4d5a2b" },
};
const pinHTML = (code: string, extra: number) => {
  const { Icon, color } = KIND[code] ?? { Icon: MapPin, color: "#334155" };
  return (
    '<span style="--c:' +
    color +
    '">' +
    renderToStaticMarkup(<Icon size={17} strokeWidth={2.4} />) +
    (extra ? "<b>+" + extra + "</b>" : "") +
    "</span>"
  );
};

const isPinned = (o: Office): o is Office & { lat: number; lng: number } =>
  typeof o.lat === "number" && typeof o.lng === "number";

function OfficeMarker({
  group,
  communeGroup,
  active,
  onSelect,
  card,
}: {
  card: ReturnType<typeof createPinCard>;
  group: (Office & { lat: number; lng: number })[];
  communeGroup: boolean;
  active: boolean;
  onSelect?: (offices: Office[]) => void;
}) {
  const t = useT();

  const first = group[0];
  const code = communeGroup ? "UBND" : first.code;
  const extra = group.length - 1;
  const point = communeGroup
    ? L.latLngBounds(group.map((office) => [office.lat, office.lng] as L.LatLngTuple)).getCenter()
    : L.latLng(first.lat, first.lng);
  const position = useMemo(() => L.latLng(point.lat, point.lng), [point.lat, point.lng]);
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "office-pin" + (active ? " active" : ""),
        iconSize: [34, 42],
        iconAnchor: [17, 40],
        popupAnchor: [0, -42],
        html: pinHTML(code, extra),
      }),
    [code, extra, active],
  );
  const label = communeGroup
    ? t("{n} cơ quan · Xã {name}", { n: group.length, name: first.name })
    : group.map((o) => o.title).join(", ");
  function showCard() {
    const { Icon, color } = KIND[code] ?? { Icon: MapPin, color: "#334155" };
    card.show({
      position,
      kicker: t("Cơ quan"),
      title: label,
      area: t("Xã {name}", { name: first.name }),
      color,
      iconSvg: renderToStaticMarkup(<Icon size={24} />),
    });
  }
  return (
    <Marker
      position={position}
      icon={icon}
      zIndexOffset={active ? 1000 : 0}
      eventHandlers={{
        add: (event) => event.target.getElement()?.setAttribute("aria-label", label),
        mouseover: showCard,
        mouseout: card.hide,
        click: () => {
          card.hide();
          onSelect?.(group);
        },
      }}
    >
      {!onSelect && (
        <Popup maxHeight={220} minWidth={200} maxWidth={260}>
          <strong>{t("Xã {name}", { name: first.name })}</strong>
          {group.map((o) => (
            <div className="office-row" key={o.code + o.name}>
              <b>{o.title}</b>
              {o.address && <span>{o.address}</span>}
              <small>{o.label}</small>
              {(o.phone || (o as { via?: string }).via) && (
                <a href={"tel:" + (o.phone || (o as { via?: string }).via)}>{o.phone || (o as { via?: string }).via}</a>
              )}
              <a
                href={"https://www.google.com/maps/search/?api=1&query=" + o.lat + "," + o.lng}
                target="_blank"
                rel="noreferrer"
              >
                {t("Chỉ đường ↗")}
              </a>
            </div>
          ))}
        </Popup>
      )}
    </Marker>
  );
}
/** Chỉ cơ quan đã được ghim vị trí (có lat, lng) mới hiện trên bản đồ. Cơ quan chưa ghim chỉ có trong danh sách. */
export function OfficeLayer({
  rows,
  focus = false,
  outline = false,
  onSelect,
  selected = [],
}: {
  rows: Office[];
  focus?: boolean;
  outline?: boolean;
  onSelect?: (offices: Office[]) => void;
  selected?: Office[];
}) {
  const t = useT();

  const map = useMap();
  const card = useMemo(() => createPinCard(map), [map]);
  useEffect(() => {
    map.on("zoomstart movestart", card.hide);
    return () => {
      map.off("zoomstart movestart", card.hide);
      card.hide();
    };
  }, [map, card]);
  const [groupByCommune, setGroupByCommune] = useState(() => map.getZoom() <= 10);
  const [isZoomedEnough, setZoomedEnough] = useState(() => isPinZoom(map));
  const [data, setData] = useState<FeatureCollection>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    const updateGroups = () => {
      setGroupByCommune(map.getZoom() <= 10);
      setZoomedEnough(isPinZoom(map));
    };
    map.on("zoomend", updateGroups);
    return () => {
      map.off("zoomend", updateGroups);
    };
  }, [map]);
  useEffect(() => {
    if (!focus && !outline) return;
    const ctrl = new AbortController();
    fetch("/data/thang_binh_new.geojson", { signal: ctrl.signal })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    return () => ctrl.abort();
  }, [focus, outline]);
  const pins = rows.filter(isPinned);
  // Ở khung nhìn rộng, mỗi xã dùng một ghim chung cho các cơ quan đã có tọa độ.
  const groups = new Map<string, typeof pins>();
  for (const o of pins) {
    const k = groupByCommune ? o.name : o.lat.toFixed(5) + "," + o.lng.toFixed(5);
    groups.set(k, [...(groups.get(k) ?? []), o]);
  }
  const names = Array.from(new Set(rows.map((o) => o.name)))
    .sort()
    .join("|");
  const pinKey = pins.map((o) => o.lat + "," + o.lng).join(";");
  useEffect(() => {
    if (!focus) return;
    if (pinKey) {
      const bounds = L.latLngBounds(pins.map((o) => [o.lat, o.lng] as [number, number]));
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16, animate: false });
      return;
    }
    if (!data || !names) return;
    const bounds = L.geoJSON(data.features.filter((f) => names.split("|").includes(f.properties?.name))).getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [15, 15], maxZoom: 13, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, focus, names, pinKey, map]);
  if (failed) return <span className="office-map-error">{t("Không tải được ranh giới xã")}</span>;
  return (
    <>
      {outline &&
        data?.features
          .filter((f) => names.split("|").includes(String(f.properties?.name)))
          .map((f) => (
            <GeoJSON
              key={String(f.properties?.name)}
              data={f}
              style={{ color: "#c8202f", weight: 2, fillOpacity: 0.06 }}
            />
          ))}
      {(focus || isZoomedEnough) &&
        Array.from(groups.entries()).map(([k, group]) => (
          <OfficeMarker
            key={k}
            group={group}
            communeGroup={groupByCommune && group.length > 1}
            active={group.some((office) =>
              selected.some((item) => item.name === office.name && item.code === office.code),
            )}
            onSelect={onSelect}
            card={card}
          />
        ))}
    </>
  );
}
export default function OfficeMap({ rows }: { rows: Office[] }) {
  return (
    <MapContainer center={center} zoom={11} scrollWheelZoom={false} className="office-map">
      <Base />
      <OfficeLayer rows={rows} focus outline />
    </MapContainer>
  );
}
