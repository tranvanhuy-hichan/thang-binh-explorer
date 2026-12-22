import type { Commune } from "./communes";
import type { Service } from "./offices";

export type Banner = { name: string; image?: string; crop?: string; url?: string };
export type PhotoCredit = { image: string; description: string; by: string; url: string };
export type SiteData = {
  communes: Commune[];
  services: Service[];
  banners: Record<string, Banner>;
  texts: Record<string, string>;
  images: Record<string, PhotoCredit>;
};
