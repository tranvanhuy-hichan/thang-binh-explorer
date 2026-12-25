import { ExternalLink } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import Crumbs from "@/components/Crumbs";
import PageHero from "@/components/PageHero";
import Emergency from "@/components/board/Emergency";
import WeatherCard from "@/components/utilities/WeatherCard";
import TodayCard from "@/components/utilities/TodayCard";
import EventsCard from "@/components/utilities/EventsCard";
import RatesCard from "@/components/utilities/RatesCard";
import { getWeather } from "@/lib/utilities/weather";
import { serviceLinks } from "@/lib/utilities/links";
import { getSite } from "@/lib/content";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Tiện ích · Thăng Bình Quê Tôi") };
}

export default async function Utilities() {
  const t = await getT();
  const [site, weather] = await Promise.all([getSite(), getWeather()]);

  return (
    <>
      <Crumbs path="/tien-ich" />
      <main className="travel-shell subpage cm ti">
        <PageHero
          title={t("Tiện ích hằng ngày")}
          lead={t("Thời tiết, lịch âm, sự kiện, tỷ giá và các dịch vụ bà con hay dùng.")}
          image={site.banners["community"]?.image ?? ""}
          position={site.banners["community"]?.crop}
        />
        <div className="ti-grid">
          <WeatherCard weather={weather} />
          <div className="ti-stack">
            <TodayCard weather={weather} />
            <section className="ti-card">
              <h2>{t("Số khẩn cấp")}</h2>
              <Emergency />
            </section>
          </div>
          <EventsCard />
          <RatesCard />
          <section className="ti-card ti-wide">
            <h2>{t("Dịch vụ hay dùng")}</h2>
            <div className="ti-links">
              {serviceLinks.map(({ title, hint, href, Icon }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                  <span aria-hidden="true"><Icon size={20} /></span>
                  <div><b>{t(title)}</b><small>{t(hint)}</small></div>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
