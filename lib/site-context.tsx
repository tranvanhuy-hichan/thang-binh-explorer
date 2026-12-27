"use client";
import { createContext, useContext } from "react";
import type { SiteData } from "./site";

const Ctx = createContext<SiteData>({
  communes: [],
  services: [],
  banners: {},
  texts: {},
  images: {},
  markers: [],
  hasAssistant: false,
});
export function SiteProvider({ site, children }: { site: SiteData; children: React.ReactNode }) {
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}
export const useSite = () => useContext(Ctx);
