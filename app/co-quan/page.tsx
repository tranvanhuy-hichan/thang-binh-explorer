import Crumbs from "@/components/Crumbs";
import { getT } from "@/lib/i18n/server";
import { listOffices } from "@/lib/guides";
import PageHero from "@/components/PageHero";
import Directory from "./directory";
import { getSite } from "@/lib/content";
export async function generateMetadata() {
  const t = await getT();
  return {
  title: t("Tra cứu cơ quan xã · Thăng Bình Quê Tôi"),
  description:
    t("Tìm địa chỉ, số điện thoại và đầu mối hành chính theo tên xã cũ hoặc mới ở Thăng Bình."),
};
}
export const dynamic = "force-dynamic";
export default async function Offices() {
  const t = await getT();
  const site = await getSite();
  
  return (
    <>
    <Crumbs path="/co-quan" />
    <main className="travel-shell subpage civic">
      <PageHero kicker={t("Dành cho người dân")} title={t("Tra cứu cơ quan")} lead={t("Tìm theo việc cần làm, số điện thoại hoặc tên xã trước và sau sáp nhập.")} image={site.banners["offices"]?.image ?? ""} position={site.banners["offices"]?.crop} />
      <Directory offices={await listOffices()} />
    </main>
    </>
  );
}
