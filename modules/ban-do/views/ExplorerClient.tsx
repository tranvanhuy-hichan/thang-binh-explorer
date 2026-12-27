"use client";
import Crumbs from "@/shared/ui/Crumbs";
import { useT } from "@/shared/i18n/client";
import { filterOffices, officeSearch } from "@/modules/cam-nang/models/offices";
import type { Office } from "@/modules/cam-nang/models/guide.model";
import { useState, useRef } from "react";
import { usePageParams } from "@/shared/lib/nav";
import Link from "next/link";
import {
  Search,
  MapPin,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ArrowUpRight,
  Clock3,
  Ticket,
  X,
  Compass,
  SlidersHorizontal,
  Navigation,
  Layers,
  LayoutGrid,
  Landmark,
  Phone,
  MapPinOff,
} from "lucide-react";
import type { Place, PlaceCategory } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/models/categories";
import { visitLocation } from "@/shared/lib/geo";
import {
  discoveryFilters,
  discoveryHref,
  filterDiscovery,
  officeDirectoryHref,
  updateDiscovery,
} from "@/modules/dia-diem/models/discovery";
import { useSearchText } from "@/shared/lib/use-search-text";
import PlacePhoto from "@/modules/dia-diem/views/PlacePhoto";
import { useSavedPlaces } from "@/modules/dia-diem/views/place-grid";
import { ThangBinhMap } from "./MapWrapper";
import { findCommune } from "@/shared/content/communes";
import { useSite } from "@/shared/content/site-context";
import RouteInfo, { RouteActionButton, RouteSummary } from "./RouteInfo";
import { useRoute } from "./useRoute";
const keys = Object.keys(categories) as PlaceCategory[];
export function Badge({ place }: { place: Place }) {
  const t = useT();
  const c = categories[place.category],
    Icon = c.icon;
  return (
    <span className="badge" style={{ background: c.soft, color: c.color }}>
      <Icon size={12} />
      {t(c.label)}
    </span>
  );
}

function OfficeDetails({ offices }: { offices: Office[] }) {
  const t = useT();
  const { services } = useSite();

  return (
    <div className="tb-map-office-details">
      {offices.map((office) => {
        const phone = office.phone || (office as { via?: string }).via;
        const directions =
          typeof office.lat === "number" && typeof office.lng === "number"
            ? `https://www.google.com/maps/search/?api=1&query=${office.lat},${office.lng}`
            : officeSearch(office);
        return (
          <article key={office.name + office.code} className="tb-map-office-card">
            {offices.length > 1 && <h3>{office.title}</h3>}
            {office.address && (
              <p>
                <MapPin size={14} /> {office.address}
              </p>
            )}
            {office.label && <p>{office.label}</p>}
            {phone && (
              <p>
                <Phone size={14} /> {phone}
              </p>
            )}
            <div className="tb-map-place-actions tb-map-office-actions">
              <a className="btn" href={directions} target="_blank" rel="noreferrer">
                <Navigation size={15} /> {t("Chỉ đường")}
              </a>
              {phone && (
                <a className="outline" href={`tel:${phone}`}>
                  <Phone size={15} /> {t("Gọi điện")}
                </a>
              )}
              <Link className="outline" href={officeDirectoryHref(services, office.name, "", office.code)}>
                {t("Chi tiết")} <ArrowUpRight size={14} />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export default function ExplorerClient({ all, offices }: { all: Place[]; offices: Office[] }) {
  const t = useT();
  const site = useSite();
  const { services } = site;
  const communeNames = site.communes.map((c) => c.name);
  const params = usePageParams();
  const discovery = discoveryFilters(params, site);
  const { query: q, area, cat, onlySaved: savedView, officeMode, suggestedCommune, sort } = discovery;
  const [searchText, setSearchText] = useSearchText(q);
  const service = officeMode ? discovery.service : "";
  const { saved, toggle } = useSavedPlaces();
  const [selected, select] = useState<Place | null>(null),
    [selectedOffices, selectOffices] = useState<Office[]>([]),
    [layers, setLayers] = useState({ current: true, old: false, fill: true }),
    [sheet, setSheet] = useState(0),
    [isListHidden, setListHidden] = useState(false),
    [selectionRevision, setSelectionRevision] = useState(0),
    [mobileFilters, showFilters] = useState(false);
  const explorer = useRef<HTMLElement>(null);
  const results = useRef<HTMLElement>(null);
  const drag = useRef<{ start: number; height: number } | null>(null);
  const swiped = useRef(false);
  const { places: base } = filterDiscovery(all, [], saved, discovery, site);
  const officeResults = filterOffices(offices, q, area, service);
  const visibleOffices = !savedView && (!cat || officeMode) ? officeResults : [];
  const matches = base.filter((p) => !cat || p.category === cat),
    active = matches.find((p) => p.id === selected?.id) || null;
  const activeOffices = visibleOffices.filter((office) =>
    selectedOffices.some((item) => item.name === office.name && item.code === office.code),
  );
  const hasSelection = !!active || activeOffices.length > 0;
  const officeTitle =
    activeOffices.length === 1 ? activeOffices[0].title : t("{n} cơ quan", { n: activeOffices.length });
  const officeArea = [...new Set(activeOffices.map((office) => t("Xã {name}", { name: office.name })))].join(" · ");
  const location = active ? visitLocation(active) : null;
  const way = useRoute(active ? { lat: active.lat, lng: active.lng } : null);
  const mapArea = area || suggestedCommune?.name || "";
  const resultCount = [
    !officeMode && t("{n} địa điểm", { n: matches.length }),
    (officeMode || visibleOffices.length > 0) && t("{n} cơ quan", { n: visibleOffices.length }),
  ]
    .filter(Boolean)
    .join(" · ");
  const directoryHref = officeMode
    ? officeDirectoryHref(services, area, q, service)
    : discoveryHref("/kham-pha", params, { xa: area });
  const resultTitle = savedView ? t("Đã lưu") : officeMode ? t("Cơ quan") : t("Khám phá Thăng Bình");
  const maxSheet = hasSelection ? 1 : 2;
  if (sort === "az") matches.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  function reset() {
    select(null);
    selectOffices([]);
    updateDiscovery({ q: "", cat: "", xa: "", service: "" });
  }
  function choose(p: Place, fromMap = false) {
    select(p);
    selectOffices([]);
    setSelectionRevision((value) => value + 1);
    setSheet(1);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      showFilters(false);
    } else if (fromMap) {
      document.getElementById("card-" + p.id)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }
  function chooseOffices(rows: Office[]) {
    select(null);
    selectOffices(rows);
    setSelectionRevision((value) => value + 1);
    setSheet(1);
    showFilters(false);
  }
  function clearDrag() {
    drag.current = null;
    explorer.current?.style.removeProperty("--map-drag-height");
    explorer.current?.removeAttribute("data-dragging");
  }
  function closePlace() {
    select(null);
    selectOffices([]);
    setSheet(0);
  }
  function toggleList() {
    if (hasSelection) {
      select(null);
      selectOffices([]);
      setSheet(2);
    } else {
      setSheet(sheet === 0 ? 2 : 0);
    }
  }
  const filters = (
    <>
      <div className="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          aria-label={t("Tìm địa điểm")}
          placeholder={t("Tìm địa điểm hoặc tên xã…")}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
              select(null);
              selectOffices([]);
              setSheet(1);
            }
          }}
        />
        {q && (
          <button onClick={() => setSearchText("")} aria-label={t("Xóa từ khóa")}>
            <X size={14} />
          </button>
        )}
      </div>
      <div className="filter-options">
        <div className="chips" role="group" aria-label={t("Danh mục địa điểm")}>
          {(["", ...keys] as const).map((k) => {
            const c = k ? categories[k] : null,
              Icon = c?.icon || LayoutGrid;
            return (
              <button
                key={k}
                title={
                  t(c?.label || "Tất cả") + " · " + base.filter((p) => !k || p.category === k).length + t(" địa điểm")
                }
                aria-pressed={k === cat}
                className={k === cat ? "on" : ""}
                onClick={() => updateDiscovery({ cat: k, service: "" })}
              >
                <Icon size={14} />
                {t(c?.label || "Tất cả")}
                <small>{base.filter((p) => !k || p.category === k).length}</small>
              </button>
            );
          })}
          {!savedView && (
            <button
              aria-pressed={officeMode}
              className={officeMode ? "on" : ""}
              onClick={() => updateDiscovery({ cat: "offices", service: "" })}
            >
              <Landmark size={14} aria-hidden="true" /> {t("Cơ quan")} <small>{officeResults.length}</small>
            </button>
          )}
        </div>
        {mapArea && (
          <p className="tb-map-area">
            <MapPin size={13} aria-hidden="true" /> {t("Xã {mapArea}", { mapArea })}
          </p>
        )}
        <div id="map-extra-filters" className={"tb-map-extra-filters" + (mobileFilters ? " is-open" : "")}>
          {officeMode && (
            <label className="select-area">
              <select
                aria-label={t("Loại cơ quan")}
                value={service}
                onChange={(e) => updateDiscovery({ service: e.target.value })}
              >
                <option value="">{t("Tất cả cơ quan")}</option>
                {services.map((s) => (
                  <option key={s.code} value={s.code}>
                    {t(s.title)}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          )}
          <label className="select-area">
            <MapPin size={16} />
            <select
              aria-label={t("Lọc theo xã")}
              value={area}
              onChange={(e) => updateDiscovery({ xa: e.target.value })}
            >
              <option value="">{t("Tất cả các xã")}</option>
              {Array.from(
                new Set([
                  ...communeNames,
                  ...all.map((p) => findCommune(site.communes, p.commune_new)?.name || p.commune_new),
                  ...(area ? [area] : []),
                ]),
              ).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
      </div>
    </>
  );
  return (
    <main
      ref={explorer}
      className={`explorer tb-map-explorer sheet-${sheet}${hasSelection ? " has-selection" : ""}${isListHidden ? " is-list-hidden" : ""}`}
    >
      <aside className="side">
        <h1 className="sr">{savedView ? t("Địa điểm đã lưu") : t("Bản đồ Thăng Bình")}</h1>
        <section className="filters">
          {filters}
          <button
            className="mobile-filters"
            aria-label={t("Bộ lọc")}
            aria-controls="map-extra-filters"
            aria-expanded={mobileFilters}
            onClick={() => showFilters(!mobileFilters)}
          >
            <SlidersHorizontal size={18} />
          </button>
        </section>
        <section ref={results} className="results" aria-label={t("Kết quả trên bản đồ")}>
          <button
            className="sheet-handle"
            aria-label={t("Đổi chiều cao bảng kết quả")}
            aria-expanded={sheet > 0}
            aria-controls={hasSelection ? "map-place-panel" : "map-results-list"}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0 || !results.current) return;
              drag.current = { start: e.clientY, height: results.current.offsetHeight };
              swiped.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const delta = drag.current.start - e.clientY;
              if (Math.abs(delta) < 6 && !swiped.current) return;
              swiped.current = true;
              explorer.current?.setAttribute("data-dragging", "");
              explorer.current?.style.setProperty("--map-drag-height", `${drag.current.height + delta}px`);
            }}
            onPointerUp={(e) => {
              if (!drag.current) return;
              const delta = drag.current.start - e.clientY;
              clearDrag();
              if (Math.abs(delta) > 24) {
                swiped.current = true;
                setSheet((v) => Math.max(0, Math.min(maxSheet, v + Math.sign(delta))));
              }
            }}
            onPointerCancel={clearDrag}
            onLostPointerCapture={clearDrag}
            onClick={() => {
              if (!swiped.current) setSheet((value) => (value + 1) % (maxSheet + 1));
              swiped.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              setSheet((value) => Math.max(0, Math.min(maxSheet, value + (e.key === "ArrowUp" ? 1 : -1))));
            }}
          >
            <span />
          </button>
          <div className="results-heading">
            <h2>{savedView ? t("Đã lưu") : officeMode ? t("Cơ quan") : t("Kết quả")}</h2>
            <span>{resultCount}</span>
          </div>
          <div className="tb-map-sheet-heading">
            <div>
              <h2>{active?.name ?? (activeOffices.length ? officeTitle : resultTitle)}</h2>
              <p>
                {active
                  ? t("Xã {commune_new}", { commune_new: active.commune_new })
                  : activeOffices.length
                    ? officeArea
                    : resultCount}
              </p>
            </div>
            {hasSelection && (
              <button type="button" className="tb-map-dismiss" aria-label={t("Đóng thông tin")} onClick={closePlace}>
                <X size={18} />
              </button>
            )}
            <button
              type="button"
              className="tb-map-list-toggle"
              onClick={toggleList}
              aria-controls="map-results-list"
              aria-expanded={!hasSelection && sheet > 0}
            >
              {sheet === 0 || hasSelection ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {sheet === 0 || hasSelection ? t("Danh sách") : t("Thu gọn")}
            </button>
          </div>
          {active && location && (
            <div className="tb-map-place" id="map-place-panel">
              <div className="tb-map-place-summary">
                <div className="tb-map-place-photo">
                  <PlacePhoto place={active} />
                </div>
                <div>
                  <Badge place={active} />
                  <p>{active.short_description}</p>
                </div>
              </div>
              <RouteSummary state={way} />
              <div className="tb-map-place-actions">
                <a className="btn" href={location.href} target="_blank" rel="noreferrer">
                  <Navigation size={16} aria-hidden="true" /> {t("Chỉ đường")}
                </a>
                <RouteActionButton state={way} />
                <Link
                  className="outline tb-map-detail"
                  href={`/dia-diem/${active.slug}`}
                  aria-label={t("Chi tiết")}
                  title={t("Chi tiết")}
                >
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <button
                  className="outline tb-map-save"
                  aria-label={(saved.includes(active.id) ? t("Bỏ lưu ") : t("Lưu ")) + active.name}
                  aria-pressed={saved.includes(active.id)}
                  onClick={() => toggle(active.id)}
                >
                  <Bookmark size={18} fill={saved.includes(active.id) ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
          )}
          {activeOffices.length > 0 && (
            <div className="tb-map-place tb-map-office-panel" id="map-place-panel">
              <OfficeDetails offices={activeOffices} />
            </div>
          )}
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
            {visibleOffices.length > 0 && (
              <p className="of-count">
                <MapPin size={14} aria-hidden="true" />
                <b>{visibleOffices.filter((o) => typeof o.lat === "number").length}</b>
                {t("/{n} cơ quan đã ghim vị trí trên bản đồ", { n: visibleOffices.length })}
              </p>
            )}
            {communeNames.map((cn) => {
              const rows = visibleOffices.filter((o) => o.name === cn);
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
                        <button className="of-main" onClick={() => chooseOffices([o])}>
                          <span
                            className="of-ico"
                            title={pinned ? t("Đã ghim trên bản đồ") : t("Chưa ghim trên bản đồ")}
                          >
                            {pinned ? (
                              <MapPin size={17} aria-hidden="true" />
                            ) : (
                              <MapPinOff size={17} aria-hidden="true" />
                            )}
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
            {!matches.length && !visibleOffices.length && (
              <div className="empty">
                <Compass />
                <h3>{savedView ? t("Chưa có địa điểm phù hợp") : t("Chưa tìm thấy địa điểm")}</h3>
                <p>
                  {savedView ? t("Chạm biểu tượng lưu trên thẻ địa điểm.") : t("Thử tên xã cũ hoặc một từ khóa khác.")}
                </p>
                <button className="outline" onClick={reset}>
                  {t("Xóa bộ lọc")}
                </button>
                <Link href="/dong-gop">{t("Đóng góp địa điểm này")}</Link>
              </div>
            )}
          </div>
        </section>
        <div className="side-foot">
          <Layers size={13} />
          {layers.current && layers.old
            ? t("Đang so sánh ranh giới hiện tại và ranh giới cũ minh họa")
            : layers.current
              ? t("Đang xem ranh giới xã hiện tại")
              : layers.old
                ? t("Đang xem ranh giới xã cũ minh họa")
                : t("Đã ẩn ranh giới xã")}
        </div>
      </aside>
      <section className="map-pane" aria-label={t("Bản đồ Thăng Bình")}>
        <Crumbs path="/ban-do" />
        <button
          type="button"
          className="side-toggle"
          onClick={() => setListHidden(!isListHidden)}
          aria-expanded={!isListHidden}
          aria-label={isListHidden ? t("Hiện danh sách") : t("Ẩn danh sách")}
          title={isListHidden ? t("Hiện danh sách") : t("Ẩn danh sách")}
        >
          {isListHidden ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <ThangBinhMap
          area={mapArea}
          places={matches}
          offices={visibleOffices}
          officeMode={officeMode}
          selected={active}
          onSelect={(p) => choose(p, true)}
          selectedOffices={activeOffices}
          onSelectOffices={chooseOffices}
          onClearSelection={closePlace}
          selectionRevision={selectionRevision}
          layers={layers}
          setLayers={setLayers}
          route={way.route}
        />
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
      </section>
    </main>
  );
}
