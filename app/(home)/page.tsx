import { listSummaries } from "@/lib/guides";
import { redirect } from "next/navigation";
import { shuffle } from "@/lib/shuffle";
import { listPlaces } from "@/lib/places";
import { listFestivals } from "@/lib/festivals";
import { listItineraries } from "@/lib/content";
import { isStormOn } from "@/lib/board";
import StormAlert from "@/components/StormAlert";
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
  const [all, festivals, summaries, itineraries] = await Promise.all([
    listPlaces(),
    listFestivals(),
    listSummaries(),
    listItineraries(),
  ]);
  const isStorm = await isStormOn();
  return <>{isStorm && <StormAlert />}<HomeDiscovery summaries={shuffle(summaries)} itineraries={itineraries} all={shuffle(all)} festivals={festivals} /></>;
}
