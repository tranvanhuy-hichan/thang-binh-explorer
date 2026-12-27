import { CalendarClock } from "lucide-react";
import type { Festival } from "@/shared/types/database";
import { nextOccurrence } from "@/modules/le-hoi/models/events";
import { getLocale, getT } from "@/shared/i18n/server";

export const formatDay = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

export default async function Countdown({ festival }: { festival: Festival }) {
  const next = nextOccurrence(festival);
  if (!next) return null;
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return (
    <span className="countdown">
      <CalendarClock size={15} aria-hidden="true" />
      <b>
        {next.ongoing
          ? t("Đang diễn ra")
          : next.daysLeft === 1
            ? t("Ngày mai")
            : t("Còn {n} ngày", { n: next.daysLeft })}
      </b>
      <span>{formatDay(next.start, locale)}</span>
    </span>
  );
}
