import { getT } from "@/shared/i18n/server";
import { listPlaces } from "@/modules/dia-diem/queries";
import { listSummaries } from "@/modules/cam-nang/queries";
import Directory from "@/modules/dia-diem/components/directory";
import { shuffle } from "@/shared/lib/shuffle";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Khám phá địa điểm · Thăng Bình Quê Tôi") };
}
export default async function Page() {
  const [all, summaries] = await Promise.all([listPlaces(), listSummaries()]);
  return <Directory summaries={shuffle(summaries)} all={shuffle(all)} />;
}
