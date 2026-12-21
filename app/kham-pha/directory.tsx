"use client";
import { mediaUrl } from "@/lib/media";
import GuideGrid from "@/components/guide-grid";
import PageHero from "@/components/PageHero";
import type { Summary } from "@/lib/guides";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Map, Search, Bookmark, MapPin, Building2, ArrowRight } from "lucide-react";
import { categories } from "@/lib/categories";
import { communeNames, findCommune } from "@/lib/communes";
import { discoveryFilters, discoveryHref, filterDiscovery, officeDirectoryHref, updateDiscovery } from "@/lib/discovery";
import { getPhotoCredit } from "@/lib/photo-credits";
import type { Place } from "@/types/database";
import { PlaceGrid, useSavedPlaces } from "@/components/place-grid";
export default function Directory({
  all,
  summaries,
}: {
  all: Place[];
  summaries: Summary[];
}) {
  const params = useSearchParams(),
    { saved, toggle } = useSavedPlaces();
  const filters = discoveryFilters(params);
  const { query, area, onlySaved, sort, suggestedCommune } = filters;
  const cat = filters.officeMode ? "" : filters.cat;
  const selectedCommune = findCommune(area);
  const photo = selectedCommune?.image ? getPhotoCredit(selectedCommune.image) : null;
  const { places: scopedPlaces, stories: scopedStories } = filterDiscovery(all, summaries, saved, filters);
  const places = scopedPlaces.filter((p) => !cat || cat === p.category);
  if (sort === "az") places.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const stories = scopedStories.filter((g) => !cat || cat === g.cat);
  if (sort === "az") stories.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return (
    <main className="travel-shell subpage">
      <PageHero
        kicker={selectedCommune ? "Giới thiệu xã" : "Thăng Bình quê tôi"}
        title={onlySaved ? "Địa điểm đã lưu" : selectedCommune ? `Xã ${selectedCommune.name}` : "Khám phá địa điểm"}
        lead={selectedCommune ? undefined : "Quán ăn, bãi biển, di tích và những lối nhỏ của sáu xã Thăng Bình."}
        image={mediaUrl("/images/bien-lang-ong.webp")}
        position="center 60%"
      >
        <Link className="pg-hero-link" href={discoveryHref("/ban-do", params, { xa: area, cat, service: "" })}>
          <Map size={16} />
          Xem bản đồ
        </Link>
      </PageHero>
      {selectedCommune && (
        <section className="tb-commune-banner" aria-label={`Giới thiệu xã ${selectedCommune.name}`}>
          <div className="tb-commune-banner-main">
            <p className="tb-commune-banner-tag">{selectedCommune.tagline}</p>
            <p>{selectedCommune.intro}</p>
            <p className="tb-commune-former"><b>Tên trước sáp nhập</b> · {selectedCommune.old}</p>
            <div className="tb-commune-banner-actions">
              <Link className="btn" href={discoveryHref("/ban-do", params, { xa: area, cat, service: "" })}>
                <Map size={15} /> Xem bản đồ xã
              </Link>
              <Link className="outline" href={officeDirectoryHref(area)}>
                <Building2 size={15} /> Cơ quan xã <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          {selectedCommune.image && <figure className="tb-commune-banner-photo">
            <img src={selectedCommune.image} alt={photo?.description ?? ""} />
            {photo && <figcaption><a href={photo.url} target="_blank" rel="noreferrer">Ảnh · {photo.by}</a></figcaption>}
          </figure>}
        </section>
      )}
      <div className="directory-bar">
        <label>
          <Search size={18} />
          <input
            aria-label="Từ khóa"
            type="search"
            value={query}
            placeholder="Tên địa điểm, món ngon, tên xã…"
            onChange={(e) => updateDiscovery({ q: e.target.value })}
          />
        </label>
        <select
          aria-label="Xã"
          value={area}
          onChange={(e) => updateDiscovery({ xa: e.target.value })}
        >
          <option value="">Tất cả các xã</option>
          {Array.from(
            new Set([...communeNames, ...all.map((p) => findCommune(p.commune_new)?.name || p.commune_new), ...(area ? [area] : [])]),
          ).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      {!area && suggestedCommune && (
        <p className="tb-commune-suggestion">
          <Link href={discoveryHref("/kham-pha", params, { xa: suggestedCommune.name })} className="text-link">
            <MapPin size={16} /> Xem xã {suggestedCommune.name} <ArrowRight size={14} />
          </Link>
        </p>
      )}
      <div className="dir-chips" role="group" aria-label="Lọc theo danh mục và sắp xếp">
        <button className={!cat ? "on" : ""} aria-pressed={!cat} onClick={() => updateDiscovery({ cat: "" })}>
          Tất cả{" "}
          <small>{scopedPlaces.length + scopedStories.length}</small>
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
              {c.label}{" "}
              <small>
                {scopedPlaces.filter((p) => p.category === key).length +
                  scopedStories.filter((g) => g.cat === key).length}
              </small>
            </button>
          );
        })}
        <select
          aria-label="Sắp xếp"
          value={sort}
          onChange={(e) => updateDiscovery({ sort: e.target.value })}
        >
          <option value="">Mới nhất</option>
          <option value="az">Tên A–Z</option>
        </select>
      </div>
      <p className="result-count" aria-live="polite">
        {places.length} địa điểm
        {!onlySaved && " · " + stories.length + " bài viết"}
      </p>
      {(!onlySaved || places.length > 0) && <section className="tb-place-results" aria-label="Địa điểm">
        <h2>Địa điểm <small>{places.length}</small></h2>
        {places.length > 0
          ? <PlaceGrid places={places} saved={saved} toggle={toggle} />
          : stories.length > 0 && <p>Chưa có địa điểm theo bộ lọc. Bạn có thể xem cẩm nang bên dưới.</p>}
      </section>}
      {stories.length > 0 && (
        <section className="tb-place-results">
          <h2>Cẩm nang địa phương <small>{stories.length}</small></h2>
          <GuideGrid items={stories} />
        </section>
      )}
      {!stories.length && !places.length && (
        <div className="empty">
          <Bookmark />
          <h2>
            {onlySaved
              ? "Chưa có địa điểm phù hợp trong danh sách lưu"
              : "Chưa tìm thấy địa điểm phù hợp"}
          </h2>
          <Link className="outline" href="/kham-pha">
            Khám phá tất cả địa điểm
          </Link>
        </div>
      )}
    </main>
  );
}
