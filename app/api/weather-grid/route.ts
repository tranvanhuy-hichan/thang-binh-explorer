import { NextResponse } from "next/server";
import { getWeatherGrid } from "@/modules/tien-ich/weather-grid-server";

export async function GET() {
  try {
    const data = await getWeatherGrid();
    return NextResponse.json(
      { data },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" } },
    );
  } catch (error) {
    console.error("Không lấy được lưới thời tiết", error);
    return NextResponse.json(
      { error: { code: "WEATHER_UNAVAILABLE", message: "Chưa lấy được bản đồ thời tiết." } },
      { status: 503 },
    );
  }
}
