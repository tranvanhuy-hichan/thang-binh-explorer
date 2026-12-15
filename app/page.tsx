import { listSummaries } from "@/lib/guides";
import { redirect } from "next/navigation";
import { listPlaces } from "@/lib/places";
import { listFestivals } from "@/lib/festivals";
import HomeDiscovery from "@/components/home-discovery";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const kept = new URLSearchParams();
  for (const key of ["q", "cat", "xa", "view", "sort"]) {
    const value = params[key];
    if (typeof value === "string" && value) kept.set(key, value);
  }
  if (kept.size) redirect("/kham-pha?" + kept);
  const [all, festivals, summaries] = await Promise.all([
    listPlaces(),
    listFestivals(),
    listSummaries(),
  ]);
  return <HomeDiscovery summaries={summaries} all={all} festivals={festivals} />;
}
