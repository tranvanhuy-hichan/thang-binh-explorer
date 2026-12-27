import type { Commune } from "./communes";
import type { Service } from "@/modules/cam-nang/models/offices";

export type Banner = { name: string; image?: string; crop?: string; url?: string };
export type PhotoCredit = { image: string; description: string; by: string; url: string };
/** view "always": hiện ở mọi mức thu phóng; còn lại chỉ hiện khi phóng gần. */
export type MapMarker = { name: string; lat: number; lng: number; view?: "always" | null };
export type SiteData = {
  communes: Commune[];
  services: Service[];
  banners: Record<string, Banner>;
  texts: Record<string, string>;
  images: Record<string, PhotoCredit>;
  /** Ghim địa danh trên bản đồ. */
  hasAssistant: boolean;
  markers: MapMarker[];
};
