"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Compass, MapPin } from "lucide-react";
import PlacePhoto from "@/modules/dia-diem/components/PlacePhoto";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";
import Badge from "./Badge";
import OfficeList from "./OfficeList";

export default function PlaceList({ explorer }: { explorer: ExplorerState }) {
  const t = useT();
  const { officeMode, directoryHref, matches, active, saved, toggle, choose } = explorer;
  const { savedView, visibleOffices, chooseOffices, reset } = explorer;
  return (
    <div className="list" id="map-results-list">
      <Link className="text-link tb-mobile-directory" href={directoryHref}>
        {officeMode ? t("Mở danh bạ cơ quan") : t("Xem địa điểm và cẩm nang")} <ArrowUpRight size={14} />
      </Link>
      {matches.map((p) => (
        <article id={"card-" + p.id} key={p.id} className={"place-card " + (active?.id === p.id ? "chosen" : "")}>
          <button className="card-body" onClick={() => choose(p)}>
            <div className="thumb">
              <PlacePhoto place={p} />
            </div>
            <div className="card-text">
              <Badge place={p} />
              <h3>{p.name}</h3>
              <div className="address">
                <MapPin size={13} /> {t("Xã {commune_new}", { commune_new: p.commune_new })}
              </div>
              <p>{p.short_description}</p>
            </div>
          </button>
          <button
            className={"save " + (saved.includes(p.id) ? "saved" : "")}
            aria-label={t("Lưu ") + p.name}
            aria-pressed={saved.includes(p.id)}
            onClick={() => toggle(p.id)}
          >
            <Bookmark size={15} fill={saved.includes(p.id) ? "currentColor" : "none"} />
          </button>
        </article>
      ))}
      <OfficeList offices={visibleOffices} onChoose={chooseOffices} />
      {!matches.length && !visibleOffices.length && (
        <div className="empty">
          <Compass />
          <h3>{savedView ? t("Chưa có địa điểm phù hợp") : t("Chưa tìm thấy địa điểm")}</h3>
          <p>{savedView ? t("Chạm biểu tượng lưu trên thẻ địa điểm.") : t("Thử tên xã cũ hoặc một từ khóa khác.")}</p>
          <button className="outline" onClick={reset}>
            {t("Xóa bộ lọc")}
          </button>
          <Link href="/dong-gop">{t("Đóng góp địa điểm này")}</Link>
        </div>
      )}
    </div>
  );
}
