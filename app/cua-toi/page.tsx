import { getT } from "@/lib/i18n/server";
import { listPlaces } from "@/lib/places";
import MyList from "./my-list";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Danh sách của tôi · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  return <MyList all={await listPlaces()} />;
}
