import "server-only";
import { cache } from "react";
import { publicRows } from "@/shared/db/db";
import { connected } from "@/shared/db/config";
import { aiReady } from "@/shared/lib/ai";
import { getLocale } from "@/shared/i18n/server";
import { merge } from "@/shared/lib/merge";
import type { Commune } from "./communes";
import type { Service } from "@/modules/cam-nang/models/offices";
import type { Itinerary } from "@/modules/lich-trinh/models/itineraries";
import type { Person } from "@/modules/gioi-thieu/models/people";
import type { Banner, MapMarker, PhotoCredit, SiteData } from "./site";

export type QuizQuestion = { q: string; options: string[]; answer: number; note: string };
export type Fact = { n: number; prefix?: string; unit: string; desc: string };
export type Milestone = { year: string; text: string };
export type Culture = { title: string; text: string; image: string };
type Row = { type: string; key: string; data: Record<string, unknown>; i18n: { en?: unknown } };

/** Toàn bộ nội dung trong bảng content, đã đổi sang ngôn ngữ đang xem. */
const rows = cache(async () => {
  if (!connected) return [] as { type: string; key: string; data: Record<string, unknown> }[];
  const r = await publicRows<Row>("select type,key,data,i18n from thangbinh.content order by type,position,key");
  const locale = await getLocale();
  return r.map((row) => ({
    type: row.type,
    key: row.key,
    data: (locale === "en" ? merge(row.data, row.i18n?.en) : row.data) as Record<string, unknown>,
  }));
});
async function of<T>(type: string, keyName?: string): Promise<T[]> {
  return (await rows())
    .filter((r) => r.type === type)
    .map((r) => (keyName ? { ...r.data, [keyName]: r.key } : r.data) as T);
}

export const listCommunes = () => of<Commune>("commune", "name");
export const listServices = () => of<Service>("service", "code");
export const listItineraries = () => of<Itinerary>("itinerary", "slug");
export const listPeople = () => of<Person>("person", "slug");
export const getPerson = async (slug: string) => (await listPeople()).find((p) => p.slug === slug);
export const listQuiz = () => of<QuizQuestion>("quiz");
export const listFacts = () => of<Fact>("fact");
export const listTimeline = () => of<Milestone>("timeline");
export const listCulture = () => of<Culture>("culture");

/** Phần dữ liệu dùng chung, chuyển xuống trình duyệt qua SiteProvider. */
export const getSite = cache(async (): Promise<SiteData> => {
  const all = await rows();
  const banners: Record<string, Banner> = {};
  const texts: Record<string, string> = {};
  const images: Record<string, PhotoCredit> = {};
  for (const { type, key, data } of all) {
    if (type === "banner") banners[key] = data as Banner;
    else if (type === "text") texts[key] = String(data.value ?? "");
    else if (type === "image" && data.by) images[String(data.image)] = data as PhotoCredit;
  }
  const markers = await of<MapMarker>("marker");
  return {
    communes: await listCommunes(),
    services: await listServices(),
    banners,
    texts,
    images,
    markers,
    hasAssistant: aiReady,
  };
});
