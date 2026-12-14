import { createHash } from "node:crypto";
const FOLDER = "thangbinh";
const FORMATS = "jpg,jpeg,png,webp,avif";
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(),
    recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}
export async function POST(req: Request) {
  const cloud =
      process.env.CLOUDINARY_CLOUD_NAME ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey = process.env.CLOUDINARY_API_KEY,
    secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !secret)
    return Response.json({ error: "not_configured" }, { status: 503 });
  const origin = req.headers.get("origin"),
    host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host)
    return new Response(null, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (limited(ip)) return new Response(null, { status: 429 });
  const timestamp = Math.floor(Date.now() / 1000),
    toSign = `allowed_formats=${FORMATS}&folder=${FOLDER}&timestamp=${timestamp}`,
    signature = createHash("sha1").update(toSign + secret).digest("hex");
  return Response.json({
    cloud,
    apiKey,
    timestamp,
    folder: FOLDER,
    allowedFormats: FORMATS,
    signature,
  });
}
