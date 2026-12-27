import Link from "next/link";
import StormStatus from "./StormStatus";
import type { getFuelPrices } from "@/modules/tien-ich/models/fuel";
import type { Level } from "@/modules/tien-ich/models/storm";
import { ExternalLink, Fuel, Megaphone, Phone, Zap } from "lucide-react";
import { getLocale, getT } from "@/shared/i18n/server";
import { lunarFromJd } from "@/shared/lib/lunar";
import { todayJd } from "@/modules/le-hoi/models/events";
import { todayInVietnam } from "@/modules/cong-dong/models/board-kinds";
import { EMERGENCY } from "@/shared/content/emergency";
import { skyOf, type Weather } from "@/modules/tien-ich/models/weather";
import { serviceLinks } from "@/modules/tien-ich/models/links";
import type { Outage } from "@/modules/tien-ich/models/outage-format";
import { listPosts } from "@/modules/cong-dong/models/board.model";
import { boardKinds } from "@/modules/cong-dong/models/board-kinds";

const OUTAGES_SHOWN = 3;
const SERVICES_SHOWN = 6;
const POSTS_SHOWN = 3;
const FUELS_SHOWN = 4;

type Props = {
  weather: Weather | null;
  events: Outage[];
  isLoaded: boolean;
  fuel: Awaited<ReturnType<typeof getFuelPrices>>;
  stormLevel: Level | null;
};

/** Tab mở sẵn: mỗi ô một việc hay cần, "Xem thêm" nhảy sang tab tương ứng. */
export default async function Overview({ weather, events, isLoaded, fuel, stormLevel }: Props) {
  const t = await getT();
  const locale = await getLocale();
  const format = (options: Intl.DateTimeFormatOptions, date: Date) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", { timeZone: "Asia/Ho_Chi_Minh", ...options }).format(
      date,
    );
  const dayOf = (day: string) =>
    format({ weekday: "short", day: "2-digit", month: "2-digit" }, new Date(day + "T12:00:00+07:00"));
  const lunar = lunarFromJd(todayJd(), Number(todayInVietnam().slice(0, 4)));
  const money = new Intl.NumberFormat(locale === "en" ? "en-GB" : "vi-VN");
  const posts = (await listPosts(null, 1)).posts.slice(0, POSTS_SHOWN);
  const next = events.filter((event) => !event.isPostponed).slice(0, OUTAGES_SHOWN);
  const sky = weather && skyOf(weather.now.code);
  const head = (Icon: typeof Zap, title: string, tab: string) => (
    <header>
      <h2>
        <Icon size={18} aria-hidden="true" />
        {t(title)}
      </h2>
      <a href={"?tab=" + tab}>{t("Xem thêm")}</a>
    </header>
  );

  return (
    <div className="ov">
      <div className="ov-wide">
        <StormStatus level={stormLevel} href="?tab=bao-lu" />
      </div>
      <section className="ov-card ov-weather">
        {!weather || !sky ? (
          <p>{t("Chưa lấy được thời tiết.")}</p>
        ) : (
          <>
            <header>
              <h2>
                {t("Thời tiết")} <small>{t("{day}/{month} âm lịch", { day: lunar.day, month: lunar.month })}</small>
              </h2>
              <a href="?tab=hom-nay">{t("Xem thêm")}</a>
            </header>
            <div className="ov-now">
              <sky.Icon size={48} aria-hidden="true" />
              <b>{Math.round(weather.now.temperature)}°</b>
              <span>
                {t(sky.label)}
                <small>{t("Cảm giác {n}°", { n: Math.round(weather.now.feels) })}</small>
              </span>
            </div>
            <ul className="ov-days">
              {weather.days.slice(1, 5).map((day) => {
                const { Icon, label } = skyOf(day.code);
                return (
                  <li key={day.date}>
                    <small>{format({ weekday: "short" }, new Date(day.date + "T12:00:00+07:00"))}</small>
                    <Icon size={20} role="img" aria-label={t(label)} />
                    <b>{Math.round(day.max)}°</b>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <section className="ov-card">
        {head(Zap, "Cúp điện sắp tới", "cup-dien")}
        {!next.length && (
          <div className="ov-empty">
            <p>{t(isLoaded ? "Chưa có lịch cúp điện nào sắp tới." : "Chưa lấy được lịch cúp điện.")}</p>
            {!isLoaded && (
              <a
                href="https://cskh.cpc.vn/tra-cuu/lich-tam-ngung-cung-cap-dien/khu-vuc"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("Xem ở trang Điện lực")}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
        <ul className="ov-list">
          {next.map((event) => (
            <li key={event.from + event.areas.join()}>
              <span>
                <b>
                  {event.areas.slice(0, 2).join(", ")}
                  {event.areas.length > 2 && "…"}
                </b>
                <small>{dayOf(event.from.slice(0, 10))}</small>
              </span>
              <em>
                {event.from.slice(11, 16)}–{event.to.slice(11, 16)}
              </em>
            </li>
          ))}
        </ul>
      </section>

      <section className="ov-card">
        {head(Fuel, "Giá xăng dầu", "hom-nay")}
        {!fuel && (
          <div className="ov-empty">
            <p>{t("Chưa lấy được giá xăng dầu. Vui lòng thử lại sau.")}</p>
          </div>
        )}
        <ul className="ov-list">
          {fuel?.items.slice(0, FUELS_SHOWN).map((item) => (
            <li key={item.name}>
              <span>
                <b>{locale === "en" ? item.english : item.name}</b>
              </span>
              <em>{money.format(item.zone1)}đ</em>
            </li>
          ))}
        </ul>
      </section>

      <section className="ov-card">
        {head(Phone, "Số khẩn cấp", "khan-cap")}
        <div className="ov-sos">
          {EMERGENCY.map(([phone, label]) => (
            <a key={phone} href={"tel:" + phone}>
              <b>{phone}</b>
              <small>{t(label)}</small>
            </a>
          ))}
        </div>
      </section>

      <section className="ov-card">
        <header>
          <h2>
            <Megaphone size={18} aria-hidden="true" />
            {t("Tin bà con")}
          </h2>
          <Link href="/cong-dong">{t("Xem thêm")}</Link>
        </header>
        {!posts.length && (
          <div className="ov-empty">
            <p>{t("Chưa có tin nào. Tìm đồ, báo ngập, tìm xe đi chung đều đăng được.")}</p>
            <Link href="/cong-dong">{t("Đăng tin")}</Link>
          </div>
        )}
        <ul className="ov-list">
          {posts.map((post) => (
            <li key={post.id}>
              <span>
                <Link href={"/cong-dong?tin=" + post.kind}>
                  <b className="ov-clip">{post.body}</b>
                </Link>
                <small>
                  {t(boardKinds[post.kind])}
                  {post.commune && " · " + post.commune}
                </small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ov-card">
        {head(ExternalLink, "Dịch vụ hay dùng", "dich-vu")}
        <div className="ov-services">
          {serviceLinks
            .filter((link) => link.title !== "Lịch cúp điện")
            .slice(0, SERVICES_SHOWN)
            .map(({ title, href, Icon }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={22} aria-hidden="true" />
                {t(title)}
              </a>
            ))}
        </div>
      </section>
    </div>
  );
}
