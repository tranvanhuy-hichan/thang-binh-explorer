import { CloudOff } from "lucide-react";
import { getLocale, getT } from "@/shared/i18n/server";
import { skyOf, type Weather } from "@/modules/tien-ich/weather";
import type { Level } from "@/modules/tien-ich/storm";
import StormStatus from "@/modules/tien-ich/components/StormStatus";

const DAYS_SHOWN = 4;

/** Ô nổi trên bản đồ: thời tiết Thăng Bình lúc này, vài ngày tới và tình hình bão lũ. */
export default async function WeatherSummary({ weather, level }: { weather: Weather | null; level: Level | null }) {
  const t = await getT();
  const locale = await getLocale();
  const weekday = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", { weekday: "short", timeZone: "UTC" });
  if (!weather) {
    return (
      <div className="wx-now">
        <CloudOff size={34} aria-hidden="true" />
        <b>--°</b>
        <span>
          <strong>Thăng Bình</strong>
          <small>{t("Đang chờ dự báo mới")}</small>
        </span>
      </div>
    );
  }
  const sky = skyOf(weather.now.code);
  return (
    <>
      <div className="wx-now">
        <sky.Icon size={34} aria-hidden="true" />
        <b>{weather.now.temperature}°</b>
        <span>
          <strong>Thăng Bình</strong>
          <small>
            {t(sky.label)} · {weather.now.wind} km/h
          </small>
        </span>
      </div>
      <ul className="wx-days">
        {weather.days.slice(0, DAYS_SHOWN).map((day) => {
          const { Icon, label } = skyOf(day.code);
          return (
            <li key={day.date}>
              <small>{weekday.format(new Date(day.date))}</small>
              <Icon size={18} role="img" aria-label={t(label)} />
              <span>
                {day.min}° <b>{day.max}°</b>
              </span>
            </li>
          );
        })}
      </ul>
      <StormStatus level={level} />
    </>
  );
}
