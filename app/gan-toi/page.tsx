import Crumbs from "@/shared/ui/Crumbs";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
import { getT } from "@/shared/i18n/server";
import PageHero from "@/shared/ui/PageHero";
import NearMe from "@/modules/dia-diem/views/near-me";
import { getSite } from "@/shared/content/content.model";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return { title: (await getT())("Gần tôi · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  const [t, places, site] = await Promise.all([getT(), listPlaces(), getSite()]);
  return (
    <>
      <Crumbs path="/gan-toi" />
      <main className="travel-shell subpage">
        <PageHero
          kicker={t("Quanh đây có gì")}
          title={t("Gần tôi")}
          lead={t("Chỗ ăn, chỗ chơi và di tích gần vị trí bạn đang đứng.")}
          image={site.banners["near"]?.image ?? ""}
          position={site.banners["near"]?.crop}
        />
        <NearMe places={places} />
      </main>
    </>
  );
}
