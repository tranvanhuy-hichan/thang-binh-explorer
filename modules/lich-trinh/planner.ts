import { distanceKm } from "@/shared/lib/near";
import type { Place, PlaceCategory } from "@/shared/types/database";

export type PlanInput = { length: "half" | "day"; interests: PlaceCategory[]; commune: string };

/**
 * Chọn điểm theo sở thích, bắt đầu từ xã đã chọn rồi đi điểm gần nhất chưa ghé,
 * luân phiên giữa các loại để tuyến không toàn một kiểu. Một ngày thì xen một chỗ ăn.
 */
export function planTrip(places: Place[], { length, interests, commune }: PlanInput) {
  const want = length === "day" ? 5 : 3;
  const chosen: PlaceCategory[] = interests.length ? interests : ["tourism", "historical", "food", "entertainment"];
  const kinds = length === "day" && !chosen.includes("food") ? [...chosen, "food" as const] : chosen;
  const exact = places.filter((p) => p.location_precision === "exact");
  const pool = exact.filter((p) => kinds.includes(p.category));
  const inCommune = exact.filter((p) => p.commune_new === commune);
  const from = inCommune.length ? inCommune : pool;
  if (!pool.length) return [];
  let at = {
    lat: from.reduce((s, p) => s + p.lat, 0) / from.length,
    lng: from.reduce((s, p) => s + p.lng, 0) / from.length,
  };
  const out: Place[] = [];
  const used = new Map<PlaceCategory, number>();
  while (out.length < want) {
    const left = pool.filter((p) => !out.includes(p));
    if (!left.length) break;
    // Phạt loại đã chọn nhiều để đa dạng hơn; chỉ một chỗ ăn mỗi buổi nếu người dùng không chỉ chọn ăn uống.
    const score = (p: Place) =>
      distanceKm(at, p) +
      (used.get(p.category) ?? 0) * 6 +
      (p.category === "food" && chosen.length > 1 && (used.get("food") ?? 0) >= (length === "day" ? 2 : 1) ? 100 : 0);
    const next = left.reduce((a, b) => (score(b) < score(a) ? b : a));
    out.push(next);
    used.set(next.category, (used.get(next.category) ?? 0) + 1);
    at = next;
  }
  return out;
}
