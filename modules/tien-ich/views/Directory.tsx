"use client";
import { useT } from "@/shared/i18n/client";
import { usePageParams } from "@/shared/lib/nav";
import {
  Search,
  Phone,
  MapPin,
  ExternalLink,
  Landmark,
  Building2,
  UsersRound,
  Shield,
  Flag,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { officeSearch, filterOffices } from "@/modules/cam-nang/models/offices";
import type { Office } from "@/modules/cam-nang/models/guide.model";
import { discoveryFilters, updateDiscovery } from "@/modules/dia-diem/models/discovery";
import { useSearchText } from "@/shared/lib/use-search-text";
import { useSite } from "@/shared/content/site-context";
import Paged from "@/shared/ui/Paged";
const icons = [Landmark, FileText, Flag, UsersRound, Shield, Building2];
export default function Directory({ offices }: { offices: Office[] }) {
  const t = useT();
  const site = useSite();
  const { services } = site;
  const communeNames = site.communes.map((c) => c.name);

  const { query: q, area, service } = discoveryFilters(usePageParams(), site);
  const [searchText, setSearchText] = useSearchText(q);
  const type = services.some(({ code }) => code === service) ? service : "";
  const matches = filterOffices(offices, q, area, type);
  const mapQuery = new URLSearchParams({
    cat: "offices",
    xa: area,
    q,
    service: type,
  });
  return (
    <>
      <div className="civic-filters">
        <label>
          <Search size={18} />
          <input
            type="search"
            aria-label={t("Tìm cơ quan")}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={t("Ví dụ: UBND Bình Sa, tạm trú, HĐND…")}
          />
        </label>
        <select aria-label={t("Xã hiện tại")} value={area} onChange={(e) => updateDiscovery({ xa: e.target.value })}>
          <option value="">{t("Tất cả 6 xã")}</option>
          {communeNames.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select
          aria-label={t("Loại cơ quan")}
          value={type}
          onChange={(e) => updateDiscovery({ service: e.target.value })}
        >
          <option value="">{t("Tất cả cơ quan")}</option>
          {services.map((s) => (
            <option key={s.code} value={s.code}>
              {t(s.title)}
            </option>
          ))}
        </select>
      </div>
      <div className="help-line">
        <div>
          <b>{t("Cần hướng dẫn thủ tục hành chính?")}</b>
          <p>
            {t("Tổng đài thành phố Đà Nẵng ·")}{" "}
            <a href={site.banners["help-source"]?.url} target="_blank" rel="noreferrer">
              {t("Thông tin 1022")}
            </a>
          </p>
        </div>
        <a className="btn" href="tel:02361022">
          <Phone size={16} />
          0236 1022
        </a>
      </div>
      <div className="section-heading">
        <p aria-live="polite">{t("{n} kết quả", { n: matches.length })}</p>
        <span className="office-links">
          <Link className="text-link" href={"/ban-do?" + mapQuery}>
            {t("Xem trên bản đồ lớn ↗")}
          </Link>
          <button className="text-link" onClick={() => updateDiscovery({ q: "", xa: "", service: "" })}>
            {t("Xóa bộ lọc")}
          </button>
        </span>
      </div>
      {!matches.length && <p className="empty">{t("Hãy thử tên xã cũ hoặc một từ khóa ngắn hơn.")}</p>}
      <Paged size={3} resetKey={[q, area, type].join("|")}>
        {communeNames.map((name) => {
          const rows = matches.filter((o) => o.name === name);
          if (!rows.length) return null;
          return (
            <section className="og" key={name}>
              <header className="og-head">
                <h2>{t("Xã {name}", { name })}</h2>
                <p>{t("Trước sáp nhập: {old}", { old: rows[0].old })}</p>
              </header>
              <ul className="og-list">
                {rows.map((o) => {
                  const Icon = icons[services.findIndex((s) => s.code === o.code)] ?? Building2;
                  const phone = o.phone || o.via || "";
                  const pretty = phone.replace(/^(\d{4})(\d{3,4})(\d{3})$/, "$1 $2 $3");
                  const pinned = typeof o.lat === "number" && typeof o.lng === "number";
                  return (
                    <li key={o.code}>
                      <span className="og-ico">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div className="og-main">
                        <b>{o.title}</b>
                        <small>{o.address ? t("{address}, xã {name}", { address: o.address, name }) : o.label}</small>
                        {phone && <small className="og-num">{pretty}</small>}
                      </div>
                      <div className="og-act">
                        {phone && (
                          <a
                            className="og-tel"
                            href={"tel:" + phone}
                            aria-label={t("Gọi ") + (o.phone ? o.title : t("đầu mối")) + t(" xã ") + name + " " + phone}
                          >
                            <Phone size={15} aria-hidden="true" />
                            <span>{pretty}</span>
                          </a>
                        )}
                        {pinned ? (
                          <Link
                            className="og-map"
                            aria-label={t("Xem {title} xã {name} trên bản đồ", { title: o.title, name })}
                            title={t("Xem vị trí trên bản đồ")}
                            href={"/ban-do?" + new URLSearchParams({ cat: "offices", xa: name, service: o.code })}
                          >
                            <MapPin size={16} aria-hidden="true" />
                          </Link>
                        ) : (
                          <a
                            className="og-map off"
                            target="_blank"
                            rel="noreferrer"
                            aria-label={t("Tìm ") + o.title + t(" xã ") + name + t(" trên Google Maps")}
                            title={t("Chưa có tọa độ trong hệ thống, tìm trên Google Maps")}
                            href={officeSearch(o)}
                          >
                            <MapPin size={16} aria-hidden="true" />
                          </a>
                        )}
                        <a
                          className="og-src"
                          href={o.source}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={t("Nguồn thông tin")}
                          title={t("Nguồn thông tin")}
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </Paged>
      <p className="directory-date">{t(site.texts["offices-note"] ?? "")}</p>
    </>
  );
}
