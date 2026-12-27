"use client";
import { useT } from "@/shared/i18n/client";
import GuideGrid from "@/modules/cam-nang/components/guide-grid";
import PageHero from "@/shared/ui/PageHero";
import type { Summary } from "@/modules/cam-nang/queries";

import Crumbs from "@/shared/ui/Crumbs";
import { photo } from "@/shared/lib/img";
import Link from "next/link";
import { usePageParams } from "@/shared/lib/nav";
import { Map, Search, Bookmark, MapPin, Building2, ArrowRight, LocateFixed } from "lucide-react";
import { categories } from "@/modules/dia-diem/categories";
import {
  discoveryFilters,
  discoveryHref,
  filterDiscovery,
  officeDirectoryHref,
  updateDiscovery,
} from "@/modules/dia-diem/discovery";
import { useSearchText } from "@/shared/lib/use-search-text";
import type { Place } from "@/shared/types/database";
import { PlaceGrid } from "./place-grid";
import { useSavedPlaces } from "@/modules/dia-diem/hooks/use-saved-places";
import { findCommune } from "@/shared/content/communes";
import { useSite } from "@/shared/content/site-context";
export default function Directory({ all, summaries }: { all: Place[]; summaries: Summary[] }) {
  const t = useT();
  const site = useSite();
  const communeNames = site.communes.map((c) => c.name);

  const params = usePageParams(),
    { saved, toggle } = useSavedPlaces();
  const filters = discoveryFilters(params, site);
  const { query, area, onlySaved, sort, suggestedCommune } = filters;
  const [searchText, setSearchText] = useSearchText(query);
  const cat = filters.officeMode ? "" : filters.cat;
  const selectedCommune = findCommune(site.communes, area);
  const credit = selectedCommune?.image ? site.images[selectedCommune.image] : null;
  const { places: scopedPlaces, stories: scopedStories } = filterDiscovery(all, summaries, saved, filters, site);
  const places = scopedPlaces.filter((p) => !cat || cat === p.category);
  if (sort === "az") places.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const stories = scopedStories.filter((g) => !cat || cat === g.cat);
  if (sort === "az") stories.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return (
    <>
      <Crumbs path="/kham-pha" label={selectedCommune && t("Xã {name}", { name: selectedCommune.name })} />
      <main className="travel-shell subpage">
        <PageHero
          kicker={selectedCommune ? t("Giới thiệu xã") : t("Thăng Bình quê tôi")}
          title={
            onlySaved
              ? t("Địa điểm đã lưu")
              : selectedCommune
                ? t("Xã {name}", { name: selectedCommune.name })
                : t("Khám phá địa điểm")
          }
          lead={selectedCommune ? undefined : t("Quán ăn, bãi biển, di tích và những lối nhỏ của sáu xã Thăng Bình.")}
          image={site.banners["explore"]?.image ?? ""}
          position={site.banners["explore"]?.crop}
        >
          <div className="pg-hero-actions">
            <Link className="pg-hero-link" href={discoveryHref("/ban-do", params, { xa: area, cat, service: "" })}>
              <Map size={16} />
              {t("Xem bản đồ")}
            </Link>
            <Link className="pg-hero-link" href="/gan-toi">
              <LocateFixed size={16} />
              {t("Gần tôi")}
            </Link>
          </div>
        </PageHero>
        {selectedCommune && (
          <section className="tb-commune-banner" aria-label={t("Giới thiệu xã {name}", { name: selectedCommune.name })}>
            <div className="tb-commune-banner-main">
              <p className="tb-commune-banner-tag">{t(selectedCommune.tagline)}</p>
              <p>{t(selectedCommune.intro)}</p>
              <p className="tb-commune-former">
                <b>{t("Tên trước sáp nhập")}</b> · {selectedCommune.old}
              </p>
              <div className="tb-commune-banner-actions">
                <Link className="btn" href={discoveryHref("/ban-do", params, { xa: area, cat, service: "" })}>
                  <Map size={15} /> {t("Xem bản đồ xã")}
                </Link>
                <Link className="outline" href={officeDirectoryHref(site.services, area)}>
                  <Building2 size={15} /> {t("Cơ quan xã")} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            {selectedCommune.image && (
              <figure className="tb-commune-banner-photo">
                <img src={photo(selectedCommune.image, 1200)} alt={credit?.description ?? ""} />
                {credit && (
                  <figcaption>
                    <a href={credit.url} target="_blank" rel="noreferrer">
                      {t("Ảnh · {by}", { by: credit.by })}
                    </a>
                  </figcaption>
                )}
              </figure>
            )}
          </section>
        )}
        <div className="directory-bar">
          <label>
            <Search size={18} />
            <input
              aria-label={t("Từ khóa")}
              type="search"
              value={searchText}
              placeholder={t("Tên địa điểm, món ngon, tên xã…")}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </label>
          <select aria-label={t("Xã")} value={area} onChange={(e) => updateDiscovery({ xa: e.target.value })}>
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
        </div>
        {!area && suggestedCommune && (
          <p className="tb-commune-suggestion">
            <Link href={discoveryHref("/kham-pha", params, { xa: suggestedCommune.name })} className="text-link">
              <MapPin size={16} /> {t("Xem xã {name}", { name: suggestedCommune.name })} <ArrowRight size={14} />
            </Link>
          </p>
        )}
        <div className="dir-chips" role="group" aria-label={t("Lọc theo danh mục và sắp xếp")}>
          <button className={!cat ? "on" : ""} aria-pressed={!cat} onClick={() => updateDiscovery({ cat: "" })}>
            {t("Tất cả")} <small>{scopedPlaces.length + scopedStories.length}</small>
          </button>
          {Object.entries(categories).map(([key, c]) => {
            const Icon = c.icon;
            return (
              <button
                key={key}
                className={cat === key ? "on" : ""}
                aria-pressed={cat === key}
                onClick={() => updateDiscovery({ cat: cat === key ? "" : key })}
              >
                <Icon size={14} />
                {t(c.label)}{" "}
                <small>
                  {scopedPlaces.filter((p) => p.category === key).length +
                    scopedStories.filter((g) => g.cat === key).length}
                </small>
              </button>
            );
          })}
          <select aria-label={t("Sắp xếp")} value={sort} onChange={(e) => updateDiscovery({ sort: e.target.value })}>
            <option value="">{t("Mới nhất")}</option>
            <option value="az">{t("Tên A–Z")}</option>
          </select>
        </div>
        <p className="result-count" aria-live="polite">
          {t("{n} địa điểm", { n: places.length })}
          {!onlySaved && " · " + stories.length + t(" bài viết")}
        </p>
        {(!onlySaved || places.length > 0) && (
          <section className="tb-place-results" aria-label={t("Địa điểm")}>
            <h2>
              {t("Địa điểm")} <small>{places.length}</small>
            </h2>
            {places.length > 0 ? (
              <PlaceGrid places={places} saved={saved} toggle={toggle} />
            ) : (
              stories.length > 0 && <p>{t("Chưa có địa điểm theo bộ lọc. Bạn có thể xem cẩm nang bên dưới.")}</p>
            )}
          </section>
        )}
        {stories.length > 0 && (
          <section className="tb-place-results">
            <h2>
              {t("Cẩm nang địa phương")} <small>{stories.length}</small>
            </h2>
            <GuideGrid items={stories} />
          </section>
        )}
        {!stories.length && !places.length && (
          <div className="empty">
            <Bookmark />
            <h2>
              {onlySaved ? t("Chưa có địa điểm phù hợp trong danh sách lưu") : t("Chưa tìm thấy địa điểm phù hợp")}
            </h2>
            <Link className="outline" href="/kham-pha">
              {t("Khám phá tất cả địa điểm")}
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
