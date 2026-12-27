"use client";
import { ArrowUpRight, MapPin, MapPinOff, Phone } from "lucide-react";
import { officeSearch } from "@/modules/cam-nang/offices";
import type { Office } from "@/modules/cam-nang/queries";
import { useSite } from "@/shared/content/site-context";
import { useT } from "@/shared/i18n/client";

type Props = { offices: Office[]; onChoose: (offices: Office[]) => void };

export default function OfficeList({ offices, onChoose }: Props) {
  const t = useT();
  const communeNames = useSite().communes.map((c) => c.name);
  return (
    <>
      {offices.length > 0 && (
        <p className="of-count">
          <MapPin size={14} aria-hidden="true" />
          <b>{offices.filter((o) => typeof o.lat === "number").length}</b>
          {t("/{n} cơ quan đã ghim vị trí trên bản đồ", { n: offices.length })}
        </p>
      )}
      {communeNames.map((cn) => {
        const rows = offices.filter((o) => o.name === cn);
        if (!rows.length) return null;
        return (
          <section className="of-group" key={cn}>
            <h3 className="of-gh">
              {t("Xã {cn}", { cn })}
              <small>
                {t("{n}/{n2} đã ghim", {
                  n: rows.filter((o) => typeof o.lat === "number").length,
                  n2: rows.length,
                })}
              </small>
            </h3>
            {rows.map((o) => {
              const phone = o.phone || (o as { via?: string }).via || "";
              const pretty = phone.replace(/^(\d{4})(\d{3,4})(\d{3})$/, "$1 $2 $3");
              const pinned = typeof o.lat === "number";
              return (
                <div className={"of-row" + (pinned ? " pinned" : "")} key={o.name + o.code}>
                  <button className="of-main" onClick={() => onChoose([o])}>
                    <span className="of-ico" title={pinned ? t("Đã ghim trên bản đồ") : t("Chưa ghim trên bản đồ")}>
                      {pinned ? <MapPin size={17} aria-hidden="true" /> : <MapPinOff size={17} aria-hidden="true" />}
                    </span>
                    <span className="of-text">
                      <b>{o.title}</b>
                      <small>{o.address || o.label}</small>
                    </span>
                  </button>
                  <div className="of-act">
                    {phone && (
                      <a
                        className="of-tel"
                        href={"tel:" + phone}
                        aria-label={t("Gọi ") + o.title + t(" xã ") + o.name + " " + phone}
                      >
                        <Phone size={14} aria-hidden="true" />
                        <span>{pretty}</span>
                      </a>
                    )}
                    {o.address && (
                      <a
                        className="of-go"
                        href={officeSearch(o)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("Mở trên Google Maps")}
                        title={t("Mở trên Google Maps")}
                      >
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
