import { getT } from "@/shared/i18n/server";
import { listPlaces } from "@/modules/dia-diem/queries";
import MyList from "@/modules/ca-nhan/components/my-list";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Danh sách của tôi · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  return <MyList all={await listPlaces()} />;
}
