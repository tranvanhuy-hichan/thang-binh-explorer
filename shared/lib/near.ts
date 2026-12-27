import type { Place } from "@/shared/types/database";
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = (x: number) => (x * Math.PI) / 180,
    dLat = r(b.lat - a.lat),
    dLng = r(b.lng - a.lng),
    h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export function nearby(place: Place, all: Place[], limit = 3) {
  return all
    .filter((p) => p.id !== place.id)
    .map((p) => ({ place: p, km: distanceKm(place, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}
export function routeURL(list: Place[]) {
  if (!list.length) return "";
  const pt = (p: Place) => p.lat + "," + p.lng,
    last = list[list.length - 1],
    mid = list.slice(0, -1).slice(0, 9);
  return (
    "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=" +
    pt(last) +
    (mid.length ? "&waypoints=" + encodeURIComponent(mid.map(pt).join("|")) : "")
  );
}
