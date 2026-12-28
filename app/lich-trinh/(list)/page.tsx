import SectionTabs from "@/shared/layout/SectionTabs";
import Link from "next/link";
import { Wand2 } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { listPlaces } from "@/modules/dia-diem/queries";
import TripCards from "@/modules/lich-trinh/components/trip-cards";
import PageHero from "@/shared/ui/PageHero";
import { getSite, listItineraries } from "@/shared/content/queries";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Lịch trình gợi ý · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  const t = await getT();
  const [site, itineraries, places] = await Promise.all([getSite(), listItineraries(), listPlaces()]);
  return (
    <>
      <SectionTabs group="plan" current="/lich-trinh" />
      <main className="travel-shell subpage">
        <PageHero
          kicker={t("Cẩm nang địa phương")}
          title={t("Lịch trình gợi ý")}
          lead={t("Chọn một buổi hoặc cả ngày để khám phá Thăng Bình theo từng điểm dừng.")}
          image={site.banners["itineraries"]?.image ?? ""}
          position={site.banners["itineraries"]?.crop}
        />
        <div className="button-row">
          <Link className="btn" href="/lich-trinh/tao">
            <Wand2 size={16} aria-hidden="true" /> {t("Tạo lịch trình của bạn")}
          </Link>
        </div>
        <TripCards places={places} itineraries={itineraries} />
      </main>
    </>
  );
}
