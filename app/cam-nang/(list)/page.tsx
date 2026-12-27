import Crumbs from "@/shared/ui/Crumbs";
import { getT } from "@/shared/i18n/server";
import Link from "next/link";
import PageHero from "@/shared/ui/PageHero";
import GuideGrid from "@/modules/cam-nang/views/guide-grid";
import { listSummaries } from "@/modules/cam-nang/models/guide.model";
import { getSite } from "@/shared/content/content.model";
import { shuffle } from "@/shared/lib/shuffle";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Cẩm nang Thăng Bình") };
}
export const dynamic = "force-dynamic";
export default async function Page() {
  const t = await getT();
  const site = await getSite();

  const summaries = await listSummaries();
  return (
    <>
      <Crumbs path="/cam-nang" />
      <main className="travel-shell subpage">
        <PageHero
          kicker={t("Cẩm nang")}
          title={t("Cẩm nang Thăng Bình")}
          lead={t("Từ làng biển phía đông đến vùng hồ phía tây, khám phá sáu xã qua những câu chuyện địa phương.")}
          image={site.banners["guides"]?.image ?? ""}
          position={site.banners["guides"]?.crop}
        >
          <div className="reading-links">
            <Link href="/gioi-thieu">{t("Lịch sử vùng đất →")}</Link>
            <Link href="/kham-pha">{t("Tìm theo xã →")}</Link>
            <Link href="/tien-ich?tab=co-quan">{t("Tra cứu cơ quan →")}</Link>
          </div>
        </PageHero>
        <GuideGrid items={shuffle(summaries)} />
      </main>
    </>
  );
}
