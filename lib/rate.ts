import "server-only";
import { headers } from "next/headers";
const hits = new Map<string, number[]>();
/** Giới hạn đơn giản trong bộ nhớ (mỗi tiến trình). Trả true nếu vượt giới hạn. */
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now(),
    recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || h.get("x-real-ip") || "local")
    .split(",")[0]
    .trim();
}
