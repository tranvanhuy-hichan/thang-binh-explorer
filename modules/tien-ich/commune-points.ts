/** Toạ độ kiểu GeoJSON: [kinh độ, vĩ độ]. */
type Ring = number[][];

export function isInside(ring: Ring, lng: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Số ngẫu nhiên có hạt giống, để mỗi lần mở trang ghim vẫn nằm đúng chỗ cũ. */
function seeded(text: string) {
  let state = [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Vài điểm rải trong ranh giới, không đứng sát nhau. */
export function pointsInside(ring: Ring, seed: string, count: number): { lat: number; lng: number }[] {
  const lngs = ring.map(([lng]) => lng);
  const lats = ring.map(([, lat]) => lat);
  const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const gap = Math.min(east - west, north - south) / 3;
  const random = seeded(seed);
  const points: { lat: number; lng: number }[] = [];
  for (let tries = 0; points.length < count && tries < 500; tries++) {
    const lng = west + random() * (east - west);
    const lat = south + random() * (north - south);
    const isCrowded = points.some((point) => Math.hypot(point.lat - lat, point.lng - lng) < gap);
    if (!isCrowded && isInside(ring, lng, lat)) points.push({ lat, lng });
  }
  return points;
}
