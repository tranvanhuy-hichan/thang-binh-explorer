import { getT } from "@/shared/i18n/server";
import WeatherScreen from "@/modules/tien-ich/components/weather-map/WeatherScreen";
import WeatherSummary from "@/modules/tien-ich/components/weather-map/WeatherSummary";
import WeatherCard from "@/modules/tien-ich/components/WeatherCard";
import StormPanel from "@/modules/tien-ich/components/StormPanel";
import { getWeather } from "@/modules/tien-ich/weather";
import { getStorm } from "@/modules/tien-ich/storm";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Thời tiết, bão lũ · Thăng Bình Quê Tôi"),
    description: t("Bản đồ gió, mưa, nhiệt độ miền Trung và Biển Đông, dự báo Thăng Bình và tin bão lũ."),
  };
}

export default async function WeatherPage() {
  const t = await getT();
  const weather = await getWeather();
  const storm = await getStorm(weather);
  return (
    <WeatherScreen
      title={t("Thời tiết Thăng Bình")}
      summary={<WeatherSummary weather={weather} level={storm.level} />}
      detail={
        <>
          <WeatherCard weather={weather} />
          <StormPanel storm={storm} />
        </>
      }
    />
  );
}
