"use client";
import dynamic from "next/dynamic";
import { Fragment, useLayoutEffect, useState, type ComponentType } from "react";
import { Map as MapIcon } from "lucide-react";
import WeatherLoading from "@/modules/tien-ich/components/weather-map/WeatherLoading";
const loading = () => (
  <div className="map-skeleton">
    <MapIcon size={30} />
    Đang tải bản đồ…
  </div>
);
/** Leaflet tự hủy khi trang bị ẩn (trang cũ được giữ lại để quay về ngay), nên lúc ẩn thì bỏ bản đồ cũ, hiện lại sẽ dựng bản mới. */
function fresh<P extends object>(Map: ComponentType<P>) {
  return function FreshMap(props: P) {
    const [run, setRun] = useState(0);
    useLayoutEffect(() => () => setRun((n) => n + 1), []);
    return (
      <Fragment key={run}>
        <Map {...props} />
      </Fragment>
    );
  };
}
export const ThangBinhMap = fresh(
  dynamic(() => import("./ThangBinhMap"), {
    ssr: false,
    loading,
  }),
);
export const LocationPickerMap = fresh(
  dynamic(() => import("./LocationPickerMap"), {
    ssr: false,
    loading,
  }),
);
export const LocationPickerModal = fresh(
  dynamic(() => import("./LocationPickerModal"), {
    ssr: false,
  }),
);
export const PlaceMiniMap = fresh(
  dynamic(() => import("./PlaceMiniMap"), {
    ssr: false,
    loading,
  }),
);
export const OfficeMap = fresh(
  dynamic(() => import("./OfficeLayer"), {
    ssr: false,
    loading,
  }),
);
export const TripMap = fresh(
  dynamic(() => import("./TripMap"), {
    ssr: false,
    loading,
  }),
);
export const FloodMap = fresh(
  dynamic(() => import("./FloodMap"), {
    ssr: false,
    loading,
  }),
);
export const WeatherMap = fresh(
  dynamic(() => import("@/modules/tien-ich/components/weather-map/WeatherMap"), {
    ssr: false,
    loading: () => <WeatherLoading />,
  }),
);
