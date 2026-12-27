"use client";
import { useT } from "@/shared/i18n/client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Check, Layers, LocateFixed, X } from "lucide-react";
import SmoothWheelZoom from "./SmoothWheelZoom";
import { Base, type BaseKey } from "./base";
import { center } from "@/shared/lib/geo";

type P = [number, number];
type Props = {
  open: boolean;
  point: P | null;
  onClose: () => void;
  onConfirm: (p: P) => void;
  /** Đổi tiêu đề khi không phải chọn một địa điểm. */
  title?: string;
  /** Khi mở từ trong một <dialog>, phải gắn vào chính dialog đó, nếu không sẽ bị nó che mất. */
  container?: HTMLElement | null;
};

const PIN =
  '<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42C17 42 4 27.5 4 16.5A13 13 0 0 1 30 16.5C30 27.5 17 42 17 42Z" fill="#0f6a43" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16.5" r="5.5" fill="#f2b84b"/></svg>';
const pinIcon = L.divIcon({ className: "pk-pin", html: PIN, iconSize: [34, 44], iconAnchor: [17, 42] });

function Inner({
  mobile,
  sel,
  setSel,
  target,
}: {
  mobile: boolean;
  sel: P | null;
  setSel: (p: P) => void;
  target: P | null;
}) {
  const map = useMap();
  useMapEvents({
    click: (e) => {
      if (!mobile) setSel([e.latlng.lat, e.latlng.lng]);
    },
    move: () => {
      if (mobile) {
        const c = map.getCenter();
        setSel([c.lat, c.lng]);
      }
    },
  });
  useEffect(() => {
    if (mobile) {
      const c = map.getCenter();
      setSel([c.lat, c.lng]);
    }
  }, [mobile, map, setSel]);
  useEffect(() => {
    if (target) map.flyTo(target, Math.max(map.getZoom(), 17), { duration: 0.8 });
  }, [target, map]);
  if (mobile || !sel) return null;
  return (
    <Marker
      position={sel}
      icon={pinIcon}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const l = (e.target as L.Marker).getLatLng();
          setSel([l.lat, l.lng]);
        },
      }}
    />
  );
}

export default function LocationPickerModal({ open, point, onClose, onConfirm, title, container }: Props) {
  const t = useT();

  const [mobile, setMobile] = useState(false),
    [sel, setSel] = useState<P | null>(point),
    [style, setStyle] = useState<BaseKey>("outdoors"),
    [target, setTarget] = useState<P | null>(null),
    [msg, setMsg] = useState(""),
    [locating, setLocating] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(max-width: 768px), (pointer: coarse)");
    const f = () => setMobile(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    if (!open) return;
    setSel(point ?? (matchMedia("(max-width: 768px), (pointer: coarse)").matches ? center : null));
    setTarget(null);
    setMsg("");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    addEventListener("keydown", esc, true);
    return () => {
      document.body.style.overflow = prev;
      removeEventListener("keydown", esc, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function here() {
    if (!navigator.geolocation) {
      setMsg(t("Thiết bị chưa hỗ trợ định vị."));
      return;
    }
    setLocating(true);
    setMsg("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const c: P = [p.coords.latitude, p.coords.longitude];
        setTarget(c);
        if (!mobile) setSel(c);
        setLocating(false);
      },
      (e) => {
        setMsg(e.code === 1 ? t("Bạn đã từ chối quyền vị trí.") : t("Không lấy được vị trí hiện tại."));
        setLocating(false);
      },
      { timeout: 12000 },
    );
  }

  if (!open) return null;
  const start = point || center;
  return createPortal(
    <div className="pk" role="dialog" aria-modal="true" aria-label={title ?? t("Định vị địa điểm")}>
      <div className="pk-box">
        <header className="pk-head">
          <div>
            <b>{title ?? t("Định vị địa điểm")}</b>
            <small>
              {mobile
                ? t("Kéo bản đồ để ghim nằm đúng vị trí cần chọn.")
                : t("Bấm vào bản đồ để đặt ghim, kéo ghim để chỉnh lại.")}
            </small>
          </div>
          <button type="button" className="pk-x" onClick={onClose} aria-label={t("Đóng")}>
            <X size={20} />
          </button>
        </header>
        <div className="pk-mapwrap">
          <MapContainer
            center={start}
            zoom={point ? 17 : 15}
            maxZoom={19}
            zoomControl={!mobile}
            scrollWheelZoom={false}
            zoomSnap={0}
            className="pk-map"
          >
            <Base style={style} />
            <SmoothWheelZoom />
            <Inner mobile={mobile} sel={sel} setSel={setSel} target={target} />
          </MapContainer>
          {mobile && <div className="pk-center" dangerouslySetInnerHTML={{ __html: PIN }} />}
          <div className="pk-tools">
            <button type="button" onClick={here} disabled={locating} aria-label={t("Vị trí của tôi")}>
              <LocateFixed size={18} />
            </button>
            <button
              type="button"
              onClick={() => setStyle(style === "outdoors" ? "satellite" : "outdoors")}
              aria-label={t("Đổi kiểu bản đồ")}
              className={style === "satellite" ? "on" : ""}
            >
              <Layers size={18} />
            </button>
          </div>
        </div>
        <footer className="pk-foot">
          <div>
            <span className="pk-coords">
              {sel ? `${sel[0].toFixed(6)}, ${sel[1].toFixed(6)}` : t("Chưa chọn vị trí")}
            </span>
            {msg && <small role="status">{msg}</small>}
          </div>
          <button type="button" className="btn" disabled={!sel} onClick={() => sel && onConfirm(sel)}>
            <Check size={17} /> {t("Xác nhận vị trí")}
          </button>
        </footer>
      </div>
    </div>,
    container ?? document.body,
  );
}
