"use client";
import { useT } from "@/shared/i18n/client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { Circle, CircleMarker, Pane } from "react-leaflet";
import type { LatLngTuple } from "leaflet";

type UserPosition = { point: LatLngTuple; accuracy: number };
type Status = "idle" | "locating" | "ready" | "denied" | "unavailable" | "unsupported";

export default function UserLocation({ onLocate }: { onLocate: (point: LatLngTuple) => void }) {
  const t = useT();

  const [position, setPosition] = useState<UserPosition | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const start = useRef<() => void>(() => {});
  const focusOnFix = useRef(false);
  const locate = useRef(onLocate);
  locate.current = onLocate;

  useEffect(() => {
    let active = true;
    let watch: number | undefined;
    let permission: PermissionStatus | undefined;
    const mobile = window.matchMedia("(max-width: 1023px)").matches;

    function stop() {
      if (watch === undefined) return;
      navigator.geolocation.clearWatch(watch);
      watch = undefined;
    }

    function update(value: UserPosition | null, state: Status) {
      if (!active) return;
      setPosition(value);
      setStatus(state);
    }

    function track() {
      if (!navigator.geolocation) {
        update(null, "unsupported");
        return;
      }
      if (watch !== undefined) return;
      setStatus("locating");
      watch = navigator.geolocation.watchPosition(
        ({ coords }) => {
          if (!active) return;
          const point: LatLngTuple = [coords.latitude, coords.longitude];
          update({ point, accuracy: coords.accuracy }, "ready");
          if (focusOnFix.current) {
            focusOnFix.current = false;
            locate.current(point);
          }
        },
        (error) => {
          if (!active) return;
          if (error.code === error.PERMISSION_DENIED) {
            stop();
            focusOnFix.current = false;
            update(null, "denied");
          } else {
            setStatus((current) => (current === "ready" ? current : "unavailable"));
          }
        },
        { enableHighAccuracy: mobile, maximumAge: 10000, timeout: 15000 },
      );
    }

    function permissionChanged() {
      if (permission?.state === "granted") track();
      if (permission?.state === "denied") {
        stop();
        focusOnFix.current = false;
        update(null, "denied");
      }
    }

    start.current = () => {
      stop();
      track();
    };
    if (mobile) track();
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((result) => {
        if (!active) return;
        permission = result;
        permission.addEventListener("change", permissionChanged);
        permissionChanged();
      })
      .catch(() => {});

    return () => {
      active = false;
      stop();
      permission?.removeEventListener("change", permissionChanged);
    };
  }, []);

  const label = {
    idle: t("Vị trí của tôi"),
    locating: t("Đang lấy vị trí…"),
    denied: t("Hãy cấp quyền vị trí trong trình duyệt"),
    unavailable: t("Thử lấy lại vị trí"),
    unsupported: t("Thiết bị chưa hỗ trợ vị trí"),
    ready: t("Tới vị trí của tôi"),
  }[status];

  return (
    <>
      <button
        className="tb-map-locate"
        type="button"
        aria-label={t("Vị trí của tôi")}
        title={label}
        data-located={position ? "true" : undefined}
        data-locating={status === "locating" ? "true" : undefined}
        aria-busy={status === "locating"}
        onClick={() => {
          if (position) onLocate(position.point);
          else {
            focusOnFix.current = true;
            if (status !== "locating") start.current();
          }
        }}
        disabled={status === "unsupported"}
      >
        <LocateFixed size={19} aria-hidden="true" />
      </button>
      <span className="sr" role="status">
        {status !== "idle" && label}
      </span>
      {position && (
        <Pane name="tb-user-location" style={{ zIndex: 625, pointerEvents: "none" }}>
          {position.accuracy > 0 && (
            <Circle
              center={position.point}
              radius={position.accuracy}
              interactive={false}
              pathOptions={{ color: "#1976b6", opacity: 0.45, fillOpacity: 0.13, weight: 1 }}
            />
          )}
          <CircleMarker
            center={position.point}
            radius={8}
            interactive={false}
            pathOptions={{
              className: "tb-map-user-position",
              color: "white",
              fillColor: "#1678cf",
              fillOpacity: 1,
              weight: 3,
            }}
          />
        </Pane>
      )}
    </>
  );
}
