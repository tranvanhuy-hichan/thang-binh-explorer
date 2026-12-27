import { listSummaries } from "@/modules/cam-nang/models/guide.model";
import { redirect } from "next/navigation";
import { shuffle } from "@/shared/lib/shuffle";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
import { listFestivals } from "@/modules/le-hoi/models/festival.model";
import { listItineraries } from "@/shared/content/content.model";
import { isStormOn } from "@/modules/cong-dong/models/board.model";
import StormAlert from "@/modules/trang-chu/views/StormAlert";
import HomeDiscovery from "@/modules/trang-chu/views/home-discovery";
import { SITE_URL } from "@/shared/lib/site-url";
export const dynamic = "force-dynamic";
/** Tên trang hiện trên kết quả Google; thiếu thì Google lấy tạm "Vercel" theo tên miền. */
const websiteJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Thăng Bình Quê Tôi",
  alternateName: ["Thăng Bình", "thangbinhquetoi.vercel.app"],
  url: `${SITE_URL}/`,
}).replace(/</g, "\\u003c");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const kept = new URLSearchParams();
  for (const key of ["q", "cat", "xa", "view", "sort"]) {
    const value = params[key];
    if (typeof value === "string" && value) kept.set(key, value);
  }
  if (kept.size) redirect("/kham-pha?" + kept);
  const [all, festivals, summaries, itineraries] = await Promise.all([
    listPlaces(),
    listFestivals(),
    listSummaries(),
    listItineraries(),
  ]);
  const isStorm = await isStormOn();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteJsonLd }} />
      {isStorm && <StormAlert />}
      <HomeDiscovery
        summaries={shuffle(summaries)}
        itineraries={itineraries}
        all={shuffle(all)}
        festivals={festivals}
      />
    </>
  );
}
