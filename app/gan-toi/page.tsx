import Crumbs from "@/components/Crumbs";
import { listPlaces } from "@/lib/places";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/PageHero";
import NearMe from "./near-me";
import { getSite } from "@/lib/content";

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
