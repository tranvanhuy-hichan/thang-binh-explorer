"use client";
import GuideGrid from "@/components/guide-grid";
import type { Summary } from "@/lib/guides";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Map, Search, Bookmark } from "lucide-react";
import { normalize } from "@/lib/geo";
import { categories } from "@/lib/categories";
import { communeNames } from "@/lib/communes";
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
  const query = params.get("q") || "",
    cat = params.get("cat") || "",
    area = params.get("xa") || "",
    onlySaved = params.get("view") === "saved";
  function update(k: string, v: string) {
    const url = new URL(location.href);
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
    history.replaceState(null, "", url);
  }
  const sort = params.get("sort") || "";
  const places = all.filter(
    (p) =>
      (!onlySaved || saved.includes(p.id)) &&
      (!cat || cat === p.category) &&
      (!area || p.commune_new === area) &&
      normalize(
        [
          p.name,
          p.short_description,
          p.commune_old,
          p.commune_new,
          p.address_new,
        ].join(" "),
      ).includes(normalize(query)),
  );
  if (sort === "az") places.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const stories = onlySaved
    ? []
    : summaries.filter(
        (g) =>
          (!cat || cat === g.cat) &&
          (!area || area === g.area) &&
          normalize([g.name, g.old, g.area, g.intro].join(" ")).includes(
            normalize(query),
          ),
      );
  if (sort === "az") stories.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return (
    <main className="travel-shell subpage">
      <div className="section-heading">
        <div>
          <div className="kicker">
            <span /> THĂNG BÌNH EXPLORER
          </div>
          <h1>{onlySaved ? "Địa điểm đã lưu" : "Khám phá địa điểm"}</h1>
        </div>
        <Link className="text-link" href={"/ban-do?" + params}>
          <Map size={16} />
          Xem bản đồ
        </Link>
      </div>
      <div className="directory-bar">
        <label>
          <Search size={18} />
          <input
            aria-label="Từ khóa"
            value={query}
            placeholder="Tên địa điểm, món ngon, tên xã…"
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        <select
          aria-label="Xã"
          value={area}
          onChange={(e) => update("xa", e.target.value)}
        >
          <option value="">Tất cả các xã</option>
          {Array.from(
            new Set([...communeNames, ...all.map((p) => p.commune_new)]),
          ).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div className="dir-chips">
        <button className={!cat ? "on" : ""} onClick={() => update("cat", "")}>
          Tất cả{" "}
          <small>{all.length + (onlySaved ? 0 : summaries.length)}</small>
        </button>
        {Object.entries(categories).map(([key, c]) => {
          const Icon = c.icon;
          return (
            <button
              key={key}
              className={cat === key ? "on" : ""}
              onClick={() => update("cat", cat === key ? "" : key)}
            >
              <Icon size={14} />
              {c.label}{" "}
              <small>
                {all.filter((p) => p.category === key).length +
                  (onlySaved
                    ? 0
                    : summaries.filter((g) => g.cat === key).length)}
              </small>
            </button>
          );
        })}
        <select
          aria-label="Sắp xếp"
          value={sort}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="">Mới nhất</option>
          <option value="az">Tên A–Z</option>
        </select>
      </div>
      <p className="result-count" aria-live="polite">
        {places.length} địa điểm
        {!onlySaved && " · " + stories.length + " bài viết"}
      </p>
      <PlaceGrid places={places} saved={saved} toggle={toggle} />
      {stories.length > 0 && (
        <section>
          <h2>Cẩm nang địa phương</h2>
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
