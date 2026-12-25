import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { listFestivals } from "@/lib/festivals";
import { nextOccurrence } from "@/lib/events";

const EVENTS_SHOWN = 6;

export default async function EventsCard() {
  const t = await getT();
  const festivals = await listFestivals();
  const upcoming = [];
  for (const festival of festivals) {
    const when = nextOccurrence(festival);
    if (when) upcoming.push({ festival, when });
  }
  upcoming.sort((a, b) => a.when.daysLeft - b.when.daysLeft);

  return (
    <section className="ti-card">
      <h2>{t("Sự kiện sắp tới")}</h2>
      {!upcoming.length && <p className="ti-muted">{t("Chưa có sự kiện nào có ngày cụ thể.")}</p>}
      <ul className="ti-events">
        {upcoming.slice(0, EVENTS_SHOWN).map(({ festival, when }) => {
          const [, month, day] = when.start.split("-");
          let left = t("Còn {n} ngày", { n: when.daysLeft });
          if (when.ongoing) left = t("Đang diễn ra");
          return (
            <li key={festival.slug}>
              <Link href={"/le-hoi/" + festival.slug}>
                <b>{day}<small>/{month}</small></b>
                <span><strong>{festival.name}</strong><small>{left}</small></span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link className="text-link" href="/le-hoi">{t("Xem tất cả lễ hội")}</Link>
    </section>
  );
}
