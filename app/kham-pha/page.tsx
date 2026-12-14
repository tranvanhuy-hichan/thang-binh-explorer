import { listPlaces } from "@/lib/places";
import { listSummaries } from "@/lib/guides";
import Directory from "./directory";
export const dynamic = "force-dynamic";
export const metadata = { title: "Khám phá địa điểm · Thăng Bình Explorer" };
export default async function Page() {
  const [all, summaries] = await Promise.all([listPlaces(), listSummaries()]);
  return <Directory summaries={summaries} all={all} />;
}
