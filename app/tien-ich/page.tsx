import { ExternalLink } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import Crumbs from "@/shared/ui/Crumbs";
import Emergency from "@/modules/cong-dong/views/Emergency";
import WeatherCard from "@/modules/tien-ich/views/WeatherCard";
import TodayCard from "@/modules/tien-ich/views/TodayCard";
import EventsCard from "@/modules/tien-ich/views/EventsCard";
import RatesCard from "@/modules/tien-ich/views/RatesCard";
import Directory from "@/modules/tien-ich/views/Directory";
import Overview from "@/modules/tien-ich/views/Overview";
import OutageList from "@/modules/tien-ich/views/OutageList";
import OutageSource from "@/modules/tien-ich/views/OutageSource";
import UtilityTabs from "@/modules/tien-ich/views/UtilityTabs";
import { getWeather } from "@/modules/tien-ich/models/weather";
import { serviceLinks } from "@/modules/tien-ich/models/links";
import { listOffices } from "@/modules/cam-nang/models/guide.model";
import { getOutages } from "@/modules/tien-ich/models/outage.model";
import FuelCard from "@/modules/tien-ich/views/FuelCard";
import StormPanel from "@/modules/tien-ich/views/StormPanel";
import { getFuelPrices } from "@/modules/tien-ich/models/fuel";
import { getStorm } from "@/modules/tien-ich/models/storm";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Tiện ích · Thăng Bình Quê Tôi"),
    description: t("Lịch cúp điện, cơ quan xã, số khẩn cấp, thời tiết và dịch vụ bà con Thăng Bình hay dùng."),
  };
}
export const dynamic = "force-dynamic";

export default async function Utilities() {
  const t = await getT();
  const [weather, outages, offices, fuel] = await Promise.all([
    getWeather(),
    getOutages(),
    listOffices(),
    getFuelPrices(),
  ]);
  const storm = await getStorm(weather);
  const isLoaded = outages.isFresh;

  return (
    <>
      <Crumbs path="/tien-ich" />
      <main className="travel-shell subpage cm ti ut-page">
        <h1 className="ut-title">{t("Tiện ích")}</h1>
        <UtilityTabs
          panels={{
            "tong-quan": (
              <Overview
                weather={weather}
                events={outages.events}
                isLoaded={isLoaded}
                fuel={fuel}
                stormLevel={storm.level}
              />
            ),
            "bao-lu": <StormPanel storm={storm} />,
            "cup-dien": (
              <section className="ti-card">
                <OutageList events={outages.events} isLoaded={isLoaded} hasSearch />
                <OutageSource updatedAt={outages.updatedAt} />
              </section>
            ),
            "co-quan": (
              <div className="civic">
                <Directory offices={offices} />
              </div>
            ),
            "hom-nay": (
              <div className="ti-grid">
                <WeatherCard weather={weather} />
                <TodayCard weather={weather} />
                <EventsCard />
                <FuelCard prices={fuel} />
                <RatesCard />
              </div>
            ),
            "khan-cap": (
              <section className="ti-card">
                <Emergency />
              </section>
            ),
            "dich-vu": (
              <section className="ti-card">
                <div className="ti-links">
                  {serviceLinks.map(({ title, hint, href, Icon }) => (
                    <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                      <span aria-hidden="true">
                        <Icon size={20} />
                      </span>
                      <div>
                        <b>{t(title)}</b>
                        <small>{t(hint)}</small>
                      </div>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </section>
            ),
          }}
        />
      </main>
    </>
  );
}
