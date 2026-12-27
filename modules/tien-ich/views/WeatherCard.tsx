import Link from "next/link";
import { Droplets, TriangleAlert, Wind } from "lucide-react";
import { getLocale, getT } from "@/shared/i18n/server";
import { HEAVY_RAIN_MM, STRONG_WIND_KMH, getWeather, skyOf, type Weather } from "@/modules/tien-ich/models/weather";

function dayName(date: string, locale: string) {
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  });
  return format.format(new Date(date));
}

export default async function WeatherCard({ weather }: { weather?: Weather | null }) {
  const t = await getT();
  const locale = await getLocale();
  const data = weather === undefined ? await getWeather() : weather;
  if (!data) {
    return (
      <section className="ti-card">
        <h2>{t("Thời tiết Thăng Bình")}</h2>
        <p className="ti-muted">{t("Chưa lấy được dự báo. Vui lòng thử lại sau.")}</p>
      </section>
    );
  }
  const sky = skyOf(data.now.code);
  const bad = data.days.find((day) => day.rain >= HEAVY_RAIN_MM || day.wind >= STRONG_WIND_KMH);

  // Thanh nhiệt độ mỗi ngày vẽ theo cùng một thang của cả tuần để so sánh được.
  const lowest = Math.min(...data.days.map((day) => day.min));
  const span = Math.max(1, Math.max(...data.days.map((day) => day.max)) - lowest);

  return (
    <section id="thoi-tiet" className="ti-card ti-weather">
      <div className="ti-w-now">
        <h2>{t("Thời tiết Thăng Bình")}</h2>
        <div className="ti-now">
          <sky.Icon size={56} aria-hidden="true" />
          <b>{data.now.temperature}°</b>
          <div>
            <strong>{t(sky.label)}</strong>
            <span>{t("Cảm giác {n}°", { n: data.now.feels })}</span>
            <span>
              <Droplets size={14} aria-hidden="true" /> {data.now.humidity}% <Wind size={14} aria-hidden="true" />{" "}
              {data.now.wind} km/h
            </span>
          </div>
        </div>
        {bad && (
          <Link className="ti-alert" href="/cong-dong?tin=flood#bang-tin">
            <TriangleAlert size={18} aria-hidden="true" />
            {t("Dự báo {day}: mưa {rain} mm, gió {wind} km/h. Xem điểm ngập và số khẩn cấp.", {
              day: dayName(bad.date, locale),
              rain: bad.rain,
              wind: bad.wind,
            })}
          </Link>
        )}
        <ol className="ti-hours" aria-label={t("Theo giờ")}>
          {data.hours.map((hour) => {
            const icon = skyOf(hour.code);
            return (
              <li key={hour.time}>
                <span>{hour.time}</span>
                <icon.Icon size={20} aria-label={t(icon.label)} />
                <b>{hour.temperature}°</b>
                <small>{hour.rainChance}%</small>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="ti-w-week">
        <h2>{t("7 ngày tới")}</h2>
        <ul className="ti-days" aria-label={t("7 ngày tới")}>
          {data.days.map((day) => {
            const icon = skyOf(day.code);
            return (
              <li key={day.date}>
                <span>{dayName(day.date, locale)}</span>
                <icon.Icon size={20} aria-hidden="true" />
                <small title={t(icon.label) + " · " + day.rain + " mm"}>{day.rainChance}%</small>
                <b>{day.min}°</b>
                <i aria-hidden="true">
                  <i
                    style={{
                      left: ((day.min - lowest) / span) * 100 + "%",
                      width: Math.max(6, ((day.max - day.min) / span) * 100) + "%",
                    }}
                  />
                </i>
                <b>{day.max}°</b>
              </li>
            );
          })}
        </ul>
        <p className="ti-source">
          {t("Dự báo tham khảo từ")}{" "}
          <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">
            Open-Meteo
          </a>
          . {t("Khi có bão, theo dõi thông báo chính thức.")}
        </p>
      </div>
    </section>
  );
}
