"use client";
import { ChevronDown, Landmark, LayoutGrid, MapPin, Search, X } from "lucide-react";
import { categories } from "@/modules/dia-diem/categories";
import { updateDiscovery } from "@/modules/dia-diem/discovery";
import { findCommune } from "@/shared/content/communes";
import { useSite } from "@/shared/content/site-context";
import type { Place, PlaceCategory } from "@/shared/types/database";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";

const keys = Object.keys(categories) as PlaceCategory[];

export default function ExplorerFilters({ explorer, all }: { explorer: ExplorerState; all: Place[] }) {
  const t = useT();
  const site = useSite();
  const { services } = site;
  const communeNames = site.communes.map((c) => c.name);
  const { q, cat, area, savedView, officeMode, service, mapArea, mobileFilters, base, officeResults } = explorer;
  const { searchText, setSearchText, submitSearch } = explorer;
  return (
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
              submitSearch();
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
}
