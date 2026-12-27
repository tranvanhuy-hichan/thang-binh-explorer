import Crumbs from "@/shared/ui/Crumbs";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
import { getT } from "@/shared/i18n/server";
import PageHero from "@/shared/ui/PageHero";
import Planner from "@/modules/lich-trinh/views/planner";
import { getSite } from "@/shared/content/content.model";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("Tạo lịch trình · Thăng Bình Quê Tôi") };
}
export default async function Page({ searchParams }: { searchParams: Promise<{ diem?: string }> }) {
  const [t, places, { diem }, site] = await Promise.all([getT(), listPlaces(), searchParams, getSite()]);
  return (
    <>
      <Crumbs path="/lich-trinh" label="Tạo lịch trình của bạn" />
      <main className="travel-shell subpage">
        <PageHero
          kicker={t("Cẩm nang địa phương")}
          title={t("Tạo lịch trình của bạn")}
          lead={t("Chọn thời gian và sở thích, trang sẽ xếp các điểm dừng gần nhau.")}
          image={site.banners["itineraries"]?.image ?? ""}
          position={site.banners["itineraries"]?.crop}
        />
        <Planner places={places} initial={typeof diem === "string" ? diem.split(",").filter(Boolean) : []} />
      </main>
    </>
  );
}
