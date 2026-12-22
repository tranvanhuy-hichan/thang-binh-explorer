"use client";
import dynamic from "next/dynamic";
import { Map as MapIcon } from "lucide-react";
const loading = () => (
  <div className="map-skeleton">
    <MapIcon size={30} />
    Đang tải bản đồ…
  </div>
);
export const ThangBinhMap = dynamic(() => import("./ThangBinhMap"), {
  ssr: false,
  loading,
});
export const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading,
});
export const LocationPickerModal = dynamic(() => import("./LocationPickerModal"), {
  ssr: false,
});
export const PlaceMiniMap = dynamic(() => import("./PlaceMiniMap"), {
  ssr: false,
  loading,
});
export const OfficeMap = dynamic(() => import("./OfficeLayer"), {
  ssr: false,
  loading,
});
export const TripMap = dynamic(() => import("./TripMap"), {
  ssr: false,
  loading,
});
