import { getT } from "@/lib/i18n/server";
import { listPlaces } from "@/lib/places";
import { listSummaries } from "@/lib/guides";
import Directory from "./directory";
import { shuffle } from "@/lib/shuffle";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Khám phá địa điểm · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  const [all, summaries] = await Promise.all([listPlaces(), listSummaries()]);
  return <Directory summaries={shuffle(summaries)} all={shuffle(all)} />;
}
