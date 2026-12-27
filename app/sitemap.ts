import type { MetadataRoute } from "next";
import { listItineraries, listPeople } from "@/shared/content/content.model";
import { listFestivals } from "@/modules/le-hoi/models/festival.model";
import { listSummaries } from "@/modules/cam-nang/models/guide.model";
import { availableTrips } from "@/modules/lich-trinh/models/itineraries";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
import { SITE_URL } from "@/shared/lib/site-url";

// Đọc dữ liệu lúc được hỏi (vẫn qua bộ nhớ đệm) để địa điểm mới duyệt tự có trong sơ đồ.
export const dynamic = "force-dynamic";

/* Không liệt kê khu quản trị, đăng nhập và danh sách riêng của từng máy (/cua-toi). */
const PAGES = [
  "/",
  "/kham-pha",
  "/ban-do",
  "/gan-toi",
  "/gioi-thieu",
  "/le-hoi",
  "/lich-trinh",
  "/cam-nang",
  "/cong-dong",
  "/cho-que",
  "/tien-ich",
  "/dong-gop",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [places, festivals, guides, itineraries, people] = await Promise.all([
    listPlaces(),
    listFestivals(),
    listSummaries(),
    listItineraries(),
    listPeople(),
  ]);
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: SITE_URL + path,
    ...(lastModified && { lastModified }),
  });

  return [
    ...PAGES.map((path) => entry(path)),
    ...places.map((place) => entry("/dia-diem/" + place.slug, place.created_at)),
    ...festivals.map((festival) => entry("/le-hoi/" + festival.slug, festival.created_at)),
    ...people.map((person) => entry("/gioi-thieu/" + person.slug)),
    ...guides.map((guide) => entry("/cam-nang/" + guide.slug)),
    ...availableTrips(itineraries, places).map((trip) => entry("/lich-trinh/" + trip.slug)),
  ];
}
