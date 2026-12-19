"use client";
import { useSearchParams } from "next/navigation";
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
import { officeSearch, filterOffices } from "@/lib/offices";
import { communeNames } from "@/lib/communes";
import type { Office } from "@/lib/guides";
import { services, helpSource } from "@/lib/offices";
import { discoveryFilters, updateDiscovery } from "@/lib/discovery";
const icons = [Landmark, FileText, Flag, UsersRound, Shield, Building2];
export default function Directory({ offices }: { offices: Office[] }) {
  const { query: q, area, service } = discoveryFilters(useSearchParams());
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
            aria-label="Tìm cơ quan"
            value={q}
            onChange={(e) => updateDiscovery({ q: e.target.value })}
            placeholder="Ví dụ: UBND Bình Sa, tạm trú, HĐND…"
          />
        </label>
        <select
          aria-label="Xã hiện tại"
          value={area}
          onChange={(e) => updateDiscovery({ xa: e.target.value })}
        >
          <option value="">Tất cả 6 xã</option>
          {communeNames.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select
          aria-label="Loại cơ quan"
          value={type}
          onChange={(e) => updateDiscovery({ service: e.target.value })}
        >
          <option value="">Tất cả cơ quan</option>
          {services.map((s) => (
            <option key={s.code} value={s.code}>
              {s.title}
            </option>
          ))}
        </select>
      </div>
      <div className="help-line">
        <div>
          <b>Cần hướng dẫn thủ tục hành chính?</b>
          <p>
            Tổng đài thành phố Đà Nẵng ·{" "}
            <a href={helpSource} target="_blank" rel="noreferrer">
              Thông tin 1022
            </a>
          </p>
        </div>
        <a className="btn" href="tel:02361022">
          <Phone size={16} />
          0236 1022
        </a>
      </div>
      <div className="section-heading">
        <p aria-live="polite">{matches.length} kết quả</p>
        <span className="office-links">
          <Link className="text-link" href={"/ban-do?" + mapQuery}>
            Xem trên bản đồ lớn ↗
          </Link>
          <button
            className="text-link"
            onClick={() => updateDiscovery({ q: "", xa: "", service: "" })}
          >
            Xóa bộ lọc
          </button>
        </span>
      </div>
      {!matches.length && (
        <p className="empty">Hãy thử tên xã cũ hoặc một từ khóa ngắn hơn.</p>
      )}
      {communeNames.map((name) => {
        const rows = matches.filter((o) => o.name === name);
        if (!rows.length) return null;
        return (
          <section className="og" key={name}>
            <header className="og-head">
              <h2>Xã {name}</h2>
              <p>Trước sáp nhập: {rows[0].old}</p>
            </header>
            <ul className="og-list">
              {rows.map((o) => {
                const Icon = icons[services.findIndex((s) => s.code === o.code)];
                const phone = o.phone || o.via || "";
                const pretty = phone.replace(/^(\d{4})(\d{3,4})(\d{3})$/, "$1 $2 $3");
                const pinned = typeof o.lat === "number" && typeof o.lng === "number";
                return (
                  <li key={o.code}>
                    <span className="og-ico"><Icon size={17} aria-hidden="true" /></span>
                    <div className="og-main">
                      <b>{o.title}</b>
                      <small>{o.address ? `${o.address}, xã ${name}` : o.label}</small>
                      {phone && <small className="og-num">{pretty}</small>}
                    </div>
                    <div className="og-act">
                      {phone && (
                        <a
                          className="og-tel"
                          href={"tel:" + phone}
                          aria-label={"Gọi " + (o.phone ? o.title : "đầu mối") + " xã " + name + " " + phone}
                        >
                          <Phone size={15} aria-hidden="true" />
                          <span>{pretty}</span>
                        </a>
                      )}
                      {pinned ? (
                        <Link
                          className="og-map"
                          aria-label={"Xem " + o.title + " xã " + name + " trên bản đồ"}
                          title="Xem vị trí trên bản đồ"
                          href={"/ban-do?" + new URLSearchParams({ cat: "offices", xa: name, service: o.code })}
                        >
                          <MapPin size={16} aria-hidden="true" />
                        </Link>
                      ) : (
                        <a
                          className="og-map off"
                          target="_blank"
                          rel="noreferrer"
                          aria-label={"Tìm " + o.title + " xã " + name + " trên Google Maps"}
                          title="Chưa có tọa độ trong hệ thống, tìm trên Google Maps"
                          href={officeSearch(o)}
                        >
                          <MapPin size={16} aria-hidden="true" />
                        </a>
                      )}
                      <a className="og-src" href={o.source} target="_blank" rel="noreferrer" aria-label="Nguồn thông tin" title="Nguồn thông tin">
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
      <p className="directory-date">
        Đối chiếu ngày 14/12/2026. Danh sách trụ sở và đầu mối hành chính công
        bố tháng 7/2025. Số theo chức danh có thể thay đổi khi điều chuyển nhân
        sự. Hãy gọi xác nhận địa điểm tiếp dân trước khi đi.
      </p>
    </>
  );
}
