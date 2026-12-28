import { ExternalLink } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import Emergency from "@/modules/cong-dong/components/Emergency";
import WeatherCard from "@/modules/tien-ich/components/WeatherCard";
import Directory from "@/modules/tien-ich/components/Directory";
import OutageList from "@/modules/tien-ich/components/OutageList";
import OutageSource from "@/modules/tien-ich/components/OutageSource";
import UtilityTabs from "@/modules/tien-ich/components/UtilityTabs";
import { getWeather } from "@/modules/tien-ich/weather";
import { serviceLinks } from "@/modules/tien-ich/links";
import { listOffices } from "@/modules/cam-nang/queries";
import { getOutages } from "@/modules/tien-ich/outages";
import StormPanel from "@/modules/tien-ich/components/StormPanel";
import { getStorm } from "@/modules/tien-ich/storm";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Tiện ích · Thăng Bình Quê Tôi"),
    description: t("Thời tiết, bão lũ, lịch cúp điện và danh bạ bà con Thăng Bình hay dùng."),
  };
}
export const dynamic = "force-dynamic";

export default async function Utilities() {
  const t = await getT();
  const [weather, outages, offices] = await Promise.all([getWeather(), getOutages(), listOffices()]);
  const storm = await getStorm(weather);

  return (
    <UtilityTabs
      panels={{
        "thoi-tiet": (
          <>
            <div className="ti-grid">
              <WeatherCard weather={weather} />
            </div>
            <StormPanel storm={storm} />
          </>
        ),
        "cup-dien": (
          <section className="ti-card">
            <OutageList events={outages.events} isLoaded={outages.isFresh} hasSearch />
            <OutageSource updatedAt={outages.updatedAt} />
          </section>
        ),
        "danh-ba": (
          <>
            <section className="ti-card">
              <h2>{t("Số khẩn cấp")}</h2>
              <Emergency />
            </section>
            <div className="civic">
              <Directory offices={offices} />
            </div>
            <section className="ti-card">
              <h2>{t("Dịch vụ hay dùng")}</h2>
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
          </>
        ),
      }}
    />
  );
}
