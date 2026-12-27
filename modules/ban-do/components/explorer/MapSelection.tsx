"use client";
import Link from "next/link";
import { ArrowUpRight, Clock3, Navigation, Ticket, X } from "lucide-react";
import PlacePhoto from "@/modules/dia-diem/components/PlacePhoto";
import RouteInfo from "@/modules/ban-do/components/RouteInfo";
import { visitLocation } from "@/shared/lib/geo";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";
import Badge from "./Badge";
import OfficeDetails from "./OfficeDetails";

export default function MapSelection({ explorer }: { explorer: ExplorerState }) {
  const t = useT();
  const { active, activeOffices, officeTitle, officeArea, closePlace, way } = explorer;
  const location = active ? visitLocation(active) : null;
  return (
    <>
      {activeOffices.length > 0 && (
        <div className="selection panel tb-map-office-selection">
          <button className="close" onClick={closePlace} aria-label={t("Đóng thông tin cơ quan")}>
            <X size={16} />
          </button>
          <div>
            <h3>{officeTitle}</h3>
            <p>{officeArea}</p>
            <OfficeDetails offices={activeOffices} />
          </div>
        </div>
      )}
      {active && location && (
        <div className="selection panel">
          <button className="close" onClick={closePlace} aria-label={t("Đóng")}>
            <X size={16} />
          </button>
          <div className="selection-photo">
            <PlacePhoto place={active} />
          </div>
          <div>
            <Badge place={active} />
            <h3>{active.name}</h3>
            <p>
              {t("Xã mới · {commune_new}", { commune_new: active.commune_new })}
              {active.commune_old && t("　|　Xã cũ · ") + active.commune_old}
            </p>
            <small>
              <Ticket size={13} />
              {active.price_range || t("Liên hệ")} <Clock3 size={13} />
              {active.opening_hours || t("Liên hệ")}
            </small>
            <div className="actions">
              <Link href={"/dia-diem/" + active.slug}>
                {t("Xem chi tiết")} <ArrowUpRight size={14} />
              </Link>
              <a href={location.href} target="_blank" rel="noreferrer">
                <Navigation size={13} />
                {t(location.label)}
              </a>
            </div>
            <RouteInfo state={way} />
          </div>
        </div>
      )}
    </>
  );
}
