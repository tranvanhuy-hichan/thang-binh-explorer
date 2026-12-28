"use client";
import { useState } from "react";
import { Navigation } from "lucide-react";
import L from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import { useT } from "@/shared/i18n/client";
import { getMyPosition } from "@/modules/ban-do/my-position";
import { GRID_BOUNDS } from "@/modules/tien-ich/weather-grid";

/** Đủ gần để thấy mình đang ở chỗ nào so với đường và xã. */
const MY_ZOOM = 12;
/** Vị trí đo trong vòng một phút vẫn dùng được, khỏi chờ máy đo lại. */
const MAX_AGE_MS = 60_000;

type Props = {
  map: LeafletMap;
  onFound: (at: L.LatLng) => void;
  onArrive: (at: L.LatLng) => void;
};

/** Bay tới chỗ người xem đang đứng, đánh dấu và mở dự báo tại đó. */
export default function MyLocationButton({ map, onFound, onArrive }: Props) {
  const t = useT();
  const [isLocating, setLocating] = useState(false);
  const [message, setMessage] = useState("");

  async function locate() {
    setLocating(true);
    setMessage("");
    try {
      const position = await getMyPosition(MAX_AGE_MS);
      const at = L.latLng(position.lat, position.lng);
      if (!L.latLngBounds(GRID_BOUNDS).contains(at)) {
        setMessage("Bạn đang ở ngoài vùng bản đồ thời tiết.");
        return;
      }
      onFound(at);
      // Mở bảng sau khi bay xong, để bảng không kéo khung nhìn giữa chừng.
      map.once("moveend", () => onArrive(at));
      map.flyTo(at, MY_ZOOM, { duration: 1.2 });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLocating(false);
    }
  }

  return (
    <>
      <button type="button" className="wm-home" aria-label={t("Vị trí của tôi")} disabled={isLocating} onClick={locate}>
        <Navigation size={16} aria-hidden="true" />
        <span>{t(isLocating ? "Đang định vị…" : "Vị trí của tôi")}</span>
      </button>
      {message && (
        <p className="wm-me-note" role="alert">
          {t(message)}
        </p>
      )}
    </>
  );
}
