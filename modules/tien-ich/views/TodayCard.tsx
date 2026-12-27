import { Sunrise, Sunset, SunMedium } from "lucide-react";
import { getLocale, getT } from "@/shared/i18n/server";
import { lunarFromJd } from "@/shared/lib/lunar";
import { todayJd } from "@/modules/le-hoi/models/events";
import { todayInVietnam } from "@/modules/cong-dong/models/board-kinds";
import type { Weather } from "@/modules/tien-ich/models/weather";

export default async function TodayCard({ weather }: { weather: Weather | null }) {
  const t = await getT();
  const locale = await getLocale();
  const solar = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    dateStyle: "full",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const lunar = lunarFromJd(todayJd(), Number(todayInVietnam().slice(0, 4)));
  const month = lunar.isLeap ? t("{n} nhuận", { n: lunar.month }) : String(lunar.month);
  const today = weather?.days[0];

  return (
    <section className="ti-card ti-today">
      <h2>{t("Hôm nay")}</h2>
      <p>{solar}</p>
      <b>{t("{day}/{month} âm lịch", { day: lunar.day, month })}</b>
      {(lunar.day === 1 || lunar.day === 15) && <em>{lunar.day === 1 ? t("Mùng một") : t("Ngày rằm")}</em>}
      {today && (
        <ul>
          <li>
            <Sunrise size={16} aria-hidden="true" /> {t("Mặt trời mọc {time}", { time: today.sunrise })}
          </li>
          <li>
            <Sunset size={16} aria-hidden="true" /> {t("Mặt trời lặn {time}", { time: today.sunset })}
          </li>
          <li>
            <SunMedium size={16} aria-hidden="true" /> {t("Chỉ số UV cao nhất {n}", { n: today.uv })}
          </li>
        </ul>
      )}
    </section>
  );
}
