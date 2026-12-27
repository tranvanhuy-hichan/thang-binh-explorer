/** Tìm đường đi xe qua máy chủ OSRM của cộng đồng OpenStreetMap (miễn phí, không cần khoá, không cam kết luôn chạy). */
const ROUTER = "https://routing.openstreetmap.de/routed-car/route/v1/driving/";

/**
 * Máy chủ tính theo ô tô chạy đường thông thoáng nên nhanh hơn thực tế nhiều.
 * Người dân chủ yếu đi xe máy: ước tính theo tốc độ trung bình này.
 */
const MOTORBIKE_KMH = 40;

export type Point = { lat: number; lng: number };
export type Route = { from: Point; line: [number, number][]; km: number; minutes: number };

type RouterReply = {
  code: string;
  routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
};

export async function findRoute(from: Point, to: Point): Promise<Route> {
  const points = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const response = await fetch(`${ROUTER}${points}?overview=full&geometries=geojson`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("router");
  const reply = (await response.json()) as RouterReply;
  const best = reply.routes?.[0];
  if (reply.code !== "Ok" || !best) throw new Error("router");
  return {
    from,
    line: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    km: best.distance / 1000,
    // Đoạn đường xấu máy chủ tính lâu hơn thì giữ số của máy chủ.
    minutes: Math.max(1, Math.round(Math.max(best.duration / 60, (best.distance / 1000 / MOTORBIKE_KMH) * 60))),
  };
}
