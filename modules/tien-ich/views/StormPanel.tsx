import Link from "next/link";
import { ExternalLink, Waves, Wind } from "lucide-react";
import { getLocale, getT } from "@/shared/i18n/server";
import { listFloods } from "@/modules/cong-dong/models/board.model";
import type { Storm } from "@/modules/tien-ich/models/storm";
import StormStatus from "./StormStatus";

const FLOODS_SHOWN = 5;

export default async function StormPanel({ storm }: { storm: Storm }) {
  const t = await getT();
  const locale = await getLocale();
  const floods = (await listFloods()).slice(0, FLOODS_SHOWN);
  // Thứ và ngày đứng hai dòng riêng để năm ô luôn thẳng hàng, dù "CN" ngắn hơn "Thứ 7".
  const language = locale === "en" ? "en-GB" : "vi-VN";
  const weekday = (day: string) =>
    new Intl.DateTimeFormat(language, { weekday: "short" }).format(new Date(day + "T12:00:00"));
  const date = (day: string) => day.slice(8, 10) + "/" + day.slice(5, 7);

  return (
    <section className="ti-card storm">
      <StormStatus level={storm.level} />
      <h2>{t("Bão trên Biển Đông")}</h2>
      {storm.typhoons === null && <p className="ti-muted">{t("Chưa lấy được tin bão.")}</p>}
      {storm.typhoons?.length === 0 && <p className="ti-muted">{t("Hiện không ghi nhận cơn bão nào.")}</p>}
      <ul className="ov-list">
        {storm.typhoons?.map((typhoon) => (
          <li key={typhoon.name}>
            <span>
              <a href={typhoon.url} target="_blank" rel="noopener noreferrer">
                <b>{typhoon.name}</b>
              </a>
              <small>{t("Gió mạnh nhất {n} km/h", { n: typhoon.speed })}</small>
            </span>
            <em>{t("Cách {n} km", { n: typhoon.distance })}</em>
          </li>
        ))}
      </ul>
      <h2>{t("Mưa, gió 5 ngày tới")}</h2>
      {!storm.days.length && <p className="ti-muted">{t("Chưa lấy được thời tiết.")}</p>}
      <ul className="storm-days">
        {storm.days.map((day) => (
          <li key={day.date} className={"is-" + day.level}>
            <strong>{weekday(day.date)}</strong>
            <small>{date(day.date)}</small>
            <b>
              {day.rain}
              <i> mm</i>
            </b>
            <small className="storm-wind">
              <Wind size={12} aria-label={t("Gió")} />
              {day.wind} km/h
            </small>
          </li>
        ))}
      </ul>
      <h2>
        <Waves size={16} aria-hidden="true" /> {t("Bà con báo ngập")}
      </h2>
      {!floods.length && <p className="ti-muted">{t("Chưa có tin báo ngập nào.")}</p>}
      <ul className="ov-list">
        {floods.map((post) => (
          <li key={post.id}>
            <span>
              <b className="ov-clip">{post.body}</b>
              <small>{post.commune}</small>
            </span>
          </li>
        ))}
      </ul>
      <p className="storm-links">
        <Link href="/cong-dong?tin=flood">{t("Báo chỗ đang ngập")}</Link>
        <a href="https://nchmf.gov.vn" target="_blank" rel="noopener noreferrer">
          {t("Bản tin chính thức")}
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </p>
      <p className="ti-source">
        {t("Tự động tổng hợp từ GDACS và Open-Meteo, không thay cảnh báo của cơ quan khí tượng.")}
      </p>
    </section>
  );
}
