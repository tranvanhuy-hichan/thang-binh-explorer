"use client";
import { Route as RouteIcon, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import type { RouteState } from "./useRoute";

function routeText(t: ReturnType<typeof useT>, km: number, minutes: number) {
  const shown = km < 10 ? km.toFixed(1) : String(Math.round(km));
  if (minutes < 60) return t("{km} km · khoảng {minutes} phút đi xe máy", { km: shown, minutes });
  return t("{km} km · khoảng {hours} giờ {minutes} phút đi xe máy", {
    km: shown,
    hours: Math.floor(minutes / 60),
    minutes: minutes % 60,
  });
}

/** Nút "Xem đường đi" và kết quả: số km, số phút. */
export default function RouteInfo({ state }: { state: RouteState }) {
  const t = useT();
  const { route, isLoading, error } = state;
  if (route) {
    return (
      <div className="rt rt-result" role="status">
        <p>
          <b>{routeText(t, route.km, route.minutes)}</b>
        </p>
        <button type="button" onClick={state.clear} aria-label={t("Ẩn đường đi")}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    );
  }
  return (
    <div className="rt">
      <button type="button" className="rt-start" onClick={() => void state.show()} disabled={isLoading}>
        <RouteIcon size={16} aria-hidden="true" />
        {isLoading ? t("Đang tìm đường…") : t("Xem đường đi")}
      </button>
      {error && (
        <p role="alert" className="rt-error">
          {t(error)}
        </p>
      )}
    </div>
  );
}

/** Bản gọn cho bảng thông tin trên điện thoại: một nút trong hàng thao tác. */
export function RouteActionButton({ state }: { state: RouteState }) {
  const t = useT();

  function toggle() {
    if (state.route) {
      state.clear();
      return;
    }
    void state.show();
  }

  return (
    <button
      type="button"
      className="outline rt-action"
      onClick={toggle}
      disabled={state.isLoading}
      aria-pressed={state.route !== null}
    >
      <RouteIcon size={16} aria-hidden="true" />
      {state.route ? t("Ẩn đường") : t("Đường đi")}
    </button>
  );
}

/** Một dòng kết quả hoặc lỗi, đi cùng RouteActionButton. */
export function RouteSummary({ state }: { state: RouteState }) {
  const t = useT();
  const { route, isLoading, error } = state;
  if (isLoading)
    return (
      <p className="rt-mini" role="status">
        {t("Đang tìm đường…")}
      </p>
    );
  if (error)
    return (
      <p className="rt-mini rt-error" role="alert">
        {t(error)}
      </p>
    );
  if (!route) return null;
  return (
    <p className="rt-mini" role="status">
      <b>{routeText(t, route.km, route.minutes)}</b>
    </p>
  );
}
