import { revalidateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/db";
import { syncOutages } from "@/lib/outages";

export const maxDuration = 60;

/** Vercel Cron gọi mỗi ngày, kèm CRON_SECRET. Không có khóa thì không ai gọi được. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const result = await syncOutages();
    revalidateTag(PUBLIC_TAG);
    return Response.json(result);
  } catch (error) {
    console.warn("outages", error);
    return Response.json({ error: "Chưa lấy được lịch cúp điện" }, { status: 502 });
  }
}
