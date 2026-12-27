import { ExternalLink } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import Crumbs from "@/components/Crumbs";
import Emergency from "@/components/board/Emergency";
import WeatherCard from "@/components/utilities/WeatherCard";
import TodayCard from "@/components/utilities/TodayCard";
import EventsCard from "@/components/utilities/EventsCard";
import RatesCard from "@/components/utilities/RatesCard";
import Directory from "@/components/utilities/Directory";
import Overview from "@/components/utilities/Overview";
import OutageList from "@/components/utilities/OutageList";
import OutageSource from "@/components/utilities/OutageSource";
import UtilityTabs from "@/components/utilities/UtilityTabs";
import { getWeather } from "@/lib/utilities/weather";
import { serviceLinks } from "@/lib/utilities/links";
import { listOffices } from "@/lib/guides";
import { getOutages } from "@/lib/outages";
import FuelCard from "@/components/utilities/FuelCard";
import StormPanel from "@/components/utilities/StormPanel";
import { getFuelPrices } from "@/lib/utilities/fuel";
import { getStorm } from "@/lib/utilities/storm";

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
