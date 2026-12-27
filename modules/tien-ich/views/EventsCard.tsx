import Link from "next/link";
import { getT } from "@/shared/i18n/server";
import { listUpcoming } from "@/modules/le-hoi/models/upcoming";

const EVENTS_SHOWN = 6;

export default async function EventsCard() {
  const t = await getT();
  const upcoming = await listUpcoming(EVENTS_SHOWN);

  return (
    <section className="ti-card">
      <h2>{t("Sự kiện sắp tới")}</h2>
      {!upcoming.length && <p className="ti-muted">{t("Chưa có sự kiện nào có ngày cụ thể.")}</p>}
      <ul className="ti-events">
        {upcoming.map(({ festival, when }) => {
          const [, month, day] = when.start.split("-");
          let left = t("Còn {n} ngày", { n: when.daysLeft });
          if (when.ongoing) left = t("Đang diễn ra");
          return (
            <li key={festival.slug}>
              <Link href={"/le-hoi/" + festival.slug}>
                <b>
                  {day}
                  <small>/{month}</small>
                </b>
                <span>
                  <strong>{festival.name}</strong>
                  <small>{left}</small>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link className="text-link" href="/le-hoi">
        {t("Xem tất cả lễ hội")}
      </Link>
    </section>
  );
}
