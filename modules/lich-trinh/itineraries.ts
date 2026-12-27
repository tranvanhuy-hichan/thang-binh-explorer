// Lịch trình gợi ý. Dữ liệu nằm trong DB (content, type = itinerary).
import type { Place } from "@/shared/types/database";

export type Itinerary = {
  slug: string;
  name: string;
  image: string;
  duration: string;
  intro: string;
  stops: { place: string; time: string; note: string }[];
};

export function availableTrips(trips: Itinerary[], places: Place[]) {
  return trips
    .map((t) => ({
      ...t,
      stops: (t.stops ?? []).flatMap(({ place: slug, time, note }) => {
        const place = places.find((p) => p.slug === slug);
        return place ? [{ place, time, note }] : [];
      }),
    }))
    .filter((t) => t.stops.length >= 2);
}
