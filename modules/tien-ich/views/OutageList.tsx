"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import { useT, useLocale } from "@/shared/i18n/client";
import { normalize } from "@/shared/lib/geo";
import Paged from "@/shared/ui/Paged";
import type { Outage } from "@/modules/tien-ich/models/outage-format";

const AREAS_SHOWN = 4;
const PAGE_SIZE = 8;
const NOT_LOADED = "Chưa lấy được lịch cúp điện. Xem ở trang Điện lực miền Trung.";

/** Danh sách các đợt cúp theo ngày, chia trang. */
export default function OutageList({
  events,
  isLoaded,
  hasSearch = false,
}: {
  events: Outage[];
  isLoaded: boolean;
  hasSearch?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const wanted = normalize(query);
  const matches = events.filter((event) => !wanted || normalize(event.areas.join(" ")).includes(wanted));
  // Giữa trưa để đổi ra thứ, ngày không bị lệch theo múi giờ của máy đang xem.
  const dayName = (day: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(day + "T12:00:00"));

  return (
    <div className="ut-outages">
      {hasSearch && (
        <label className="ut-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t("Tìm khu vực")}
            placeholder={t("Tìm khu vực, ví dụ Bình Nam")}
          />
        </label>
      )}
      {!matches.length && (
        <p className="ut-empty">
          {t(
            !isLoaded
              ? NOT_LOADED
              : wanted
                ? "Không thấy khu vực này trong lịch cúp điện."
                : "Chưa có lịch cúp điện nào sắp tới.",
          )}
        </p>
      )}
      <Paged size={PAGE_SIZE} as="ul" resetKey={"cup-dien:" + query}>
        {matches.map((event, i) => (
          <li
            key={event.from + event.to + event.reason + event.areas.join()}
            className={event.isPostponed ? "is-off" : ""}
          >
            {/* Đầu mỗi trang và mỗi khi sang ngày khác thì ghi lại ngày. */}
            {(i % PAGE_SIZE === 0 || matches[i - 1].from.slice(0, 10) !== event.from.slice(0, 10)) && (
              <h3>{dayName(event.from.slice(0, 10))}</h3>
            )}
            <b>
              {event.from.slice(11, 16)}–{event.to.slice(11, 16)}
            </b>
            <div>
              {event.areas.length > AREAS_SHOWN && !wanted ? (
                <details>
                  <summary>
                    {event.areas.slice(0, AREAS_SHOWN).join(", ")}{" "}
                    <em>{t("+{n} khu", { n: event.areas.length - AREAS_SHOWN })}</em>
                  </summary>
                  {event.areas.slice(AREAS_SHOWN).join(", ")}
                </details>
              ) : (
                <p>{event.areas.join(", ")}</p>
              )}
              <small>
                {event.isPostponed && <em>{t("Đã hoãn")} · </em>}
                {event.reason}
              </small>
            </div>
          </li>
        ))}
      </Paged>
    </div>
  );
}
