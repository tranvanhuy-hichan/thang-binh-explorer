import type { Place } from "@/types/database";

export const center: [number, number] = [15.7412, 108.3525];
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();
export const slugify = (value: string) =>
  normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function coordinates(lat: number, lng: number) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}
export function parseMapsURL(value: string): [number, number] | null {
  let s: string;
  try {
    s = decodeURIComponent(value);
  } catch {
    return null;
  }
  const m =
    s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/) ||
    s.match(
      /(?:@|[?&](?:q|ll|query|destination)=)(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    );
  return m && coordinates(+m[1], +m[2]) ? [+m[1], +m[2]] : null;
}
export function pointInPolygon(lng: number, lat: number, ring: number[][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x, y] = ring[i],
      [a, b] = ring[j];
    if (y > lat !== b > lat && lng < ((a - x) * (lat - y)) / (b - y) + x)
      inside = !inside;
  }
  return inside;
}
export function visitLocation(place: Pick<Place, "name" | "address_new" | "commune_new" | "lat" | "lng" | "location_precision">) {
  const approximate = place.location_precision !== "exact";
  if (approximate) {
    const query = [place.name, place.address_new || `xã ${place.commune_new}`, "Đà Nẵng"].join(", ");
    return {
      approximate,
      label: "Xem khu vực",
      href: `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`,
    };
  }

  return {
    approximate,
    label: "Chỉ đường",
    href: `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`,
  };
}
