"use client";
import { filterOffices, officeSearch, services } from "@/lib/offices";
import type { Office } from "@/lib/guides";
import { communeNames } from "@/lib/communes";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Bookmark,
  ChevronDown,
  ArrowUpRight,
  Clock3,
  Ticket,
  X,
  Compass,
  SlidersHorizontal,
  Navigation,
  Layers,
  LayoutGrid,
} from "lucide-react";
import type { Place, PlaceCategory } from "@/types/database";
import { categories } from "@/lib/categories";
import { directions, normalize } from "@/lib/geo";
import PlacePhoto from "./PlacePhoto";
import { ThangBinhMap } from "./map/MapWrapper";
const keys = Object.keys(categories) as PlaceCategory[];
export function Badge({ place }: { place: Place }) {
  const c = categories[place.category],
    Icon = c.icon;
  return (
    <span className="badge" style={{ background: c.soft, color: c.color }}>
      <Icon size={12} />
      {c.label}
    </span>
  );
}
export default function ExplorerClient({
  all,
  offices,
}: {
  all: Place[];
  offices: Office[];
}) {
  const params = useSearchParams(),
    savedView = params.get("view") === "saved";
  const [q, setQ] = useState(params.get("q") || ""),
    [term, setTerm] = useState(q),
    [cat, setCat] = useState(params.get("cat") || ""),
    [area, setArea] = useState(params.get("xa") || "");
  const [selected, select] = useState<Place | null>(null),
    [saved, setSaved] = useState<string[]>([]),
    [layers, setLayers] = useState({ current: true, old: false }),
    [sheet, setSheet] = useState(1),
    [mobileFilters, showFilters] = useState(false);
  const drag = useRef(0),
    swiped = useRef(false);
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(
        localStorage.getItem("tb-saved") || "[]",
      );
      if (Array.isArray(data))
        setSaved(data.filter((v): v is string => typeof v === "string"));
    } catch {}
  }, []);
  const urlQ = params.get("q") || "",
    urlCat = params.get("cat") || "",
    urlArea = params.get("xa") || "";
  useEffect(() => {
    setQ(urlQ);
    setTerm(urlQ);
    setCat(urlCat);
    setArea(urlArea);
  }, [urlQ, urlCat, urlArea]);
  function sync(k: string, v: string) {
    const u = new URL(location.href);
    if (v) u.searchParams.set(k, v);
    else u.searchParams.delete(k);
    history.replaceState(null, "", u);
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(q);
      sync("q", q);
    }, 220);
    return () => clearTimeout(timer);
  }, [q]);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((v) => v !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem("tb-saved", JSON.stringify(next));
    } catch {}
  }
  const base = all.filter(
    (p) =>
      (!savedView || saved.includes(p.id)) &&
      (!area || p.commune_new === area) &&
      normalize(
        [
          p.name,
          p.short_description,
          p.address_new,
          p.commune_new,
          p.commune_old,
        ].join(" "),
      ).includes(normalize(term)),
  );
  const officeMode = cat === "offices" && !savedView;
  const service = officeMode ? params.get("service") || "" : "";
  const officeResults = filterOffices(offices, term, area, service);
  const visibleOffices =
    !savedView && (!cat || officeMode) ? officeResults : [];
  const matches = base.filter((p) => !cat || p.category === cat),
    active = matches.find((p) => p.id === selected?.id) || null;
  function reset() {
    setQ("");
    setTerm("");
    setCat("");
    setArea("");
    for (const k of ["q", "cat", "xa", "service"]) sync(k, "");
  }
  function choose(p: Place, fromMap = false) {
    select(p);
    if (fromMap)
      document
        .getElementById("card-" + p.id)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (window.innerWidth < 1024) setSheet(0);
  }
  const filters = (
    <>
      <div className="search">
        <Search size={18} />
        <input
          aria-label="Tìm địa điểm"
          placeholder="Tìm địa điểm, món ăn, tên xã…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {q && (
          <button onClick={() => setQ("")} aria-label="Xóa từ khóa">
            <X size={14} />
          </button>
        )}
      </div>
      <div className={"filter-options " + (mobileFilters ? "mobile-open" : "")}>
        <div className="chips">
          {(["", ...keys] as const).map((k) => {
            const c = k ? categories[k] : null,
              Icon = c?.icon || LayoutGrid;
            return (
              <button
                key={k}
                title={
                  (c?.label || "Tất cả") +
                  " · " +
                  base.filter((p) => !k || p.category === k).length +
                  " địa điểm"
                }
                aria-pressed={k === cat}
                className={k === cat ? "on" : ""}
                onClick={() => {
                  setCat(k);
                  sync("cat", k);
                  sync("service", "");
                }}
              >
                <Icon size={14} />
                {c?.label || "Tất cả"}
                <small>
                  {base.filter((p) => !k || p.category === k).length}
                </small>
              </button>
            );
          })}
          {!savedView && (
            <button
              aria-pressed={officeMode}
              className={officeMode ? "on" : ""}
              onClick={() => {
                setCat("offices");
                sync("cat", "offices");
                sync("service", "");
              }}
            >
              Cơ quan <small>{officeResults.length}</small>
            </button>
          )}
        </div>
        {officeMode && (
          <label className="select-area">
            <select
              aria-label="Loại cơ quan"
              value={service}
              onChange={(e) => sync("service", e.target.value)}
            >
              <option value="">Tất cả cơ quan</option>
              {services.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.title}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        )}
        <label className="select-area">
          <MapPin size={16} />
          <select
            aria-label="Lọc theo xã"
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              sync("xa", e.target.value);
            }}
          >
            <option value="">Tất cả các xã</option>
            {Array.from(
              new Set([...communeNames, ...all.map((p) => p.commune_new)]),
            ).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
    </>
  );
  return (
    <main className={"explorer sheet-" + sheet}>
      <aside className="side">
        <section className="intro">
          <h1>{savedView ? "Địa điểm đã lưu" : "Bản đồ Thăng Bình"}</h1>
          <p>
            {savedView
              ? "Những nơi bạn muốn ghé thăm."
              : "Sáu xã thuộc thành phố Đà Nẵng. Chọn một địa điểm để xem trên bản đồ."}
          </p>
        </section>
        <section className="filters">
          {filters}
          <button
            className="mobile-filters"
            aria-label="Bộ lọc"
            onClick={() => showFilters(!mobileFilters)}
          >
            <SlidersHorizontal size={18} />
          </button>
        </section>
        <section className="results">
          <button
            className="sheet-handle"
            aria-label="Thay đổi chiều cao danh sách"
            onPointerDown={(e) => {
              drag.current = e.clientY;
              swiped.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              const delta = drag.current - e.clientY;
              if (Math.abs(delta) > 24) {
                swiped.current = true;
                setSheet((v) => Math.max(0, Math.min(2, v + Math.sign(delta))));
              }
            }}
            onClick={() => {
              if (!swiped.current) setSheet((sheet + 1) % 3);
            }}
          >
            <span />
          </button>
          <div className="results-heading">
            <h2>{savedView ? "Đã lưu" : officeMode ? "Cơ quan" : "Kết quả"}</h2>
            <span>
              {!officeMode && matches.length + " địa điểm "}
              {visibleOffices.length > 0 &&
                "· " + visibleOffices.length + " cơ quan"}
            </span>
          </div>
          <div className="list">
            {matches.map((p) => (
              <article
                id={"card-" + p.id}
                key={p.id}
                className={
                  "place-card " + (active?.id === p.id ? "chosen" : "")
                }
              >
                <button className="card-body" onClick={() => choose(p)}>
                  <div className="thumb">
                    <PlacePhoto place={p} />
                  </div>
                  <div className="card-text">
                    <Badge place={p} />
                    <h3>{p.name}</h3>
                    <div className="address">
                      <MapPin size={13} /> Xã {p.commune_new}
                    </div>
                    <p>{p.short_description}</p>
                  </div>
                </button>
                <button
                  className={"save " + (saved.includes(p.id) ? "saved" : "")}
                  aria-label={"Lưu " + p.name}
                  aria-pressed={saved.includes(p.id)}
                  onClick={() => toggle(p.id)}
                >
                  <Bookmark
                    size={15}
                    fill={saved.includes(p.id) ? "currentColor" : "none"}
                  />
                </button>
              </article>
            ))}
            {visibleOffices.length > 0 && (
              <p>
                {visibleOffices.filter((o) => typeof o.lat === "number").length}/
                {visibleOffices.length} cơ quan đã ghim vị trí trên bản đồ.
              </p>
            )}
            {visibleOffices.map((o) => (
              <div className="office-row" key={o.name + o.code}>
                <button
                  className="text-link"
                  onClick={() => {
                    setCat("offices");
                    sync("cat", "offices");
                    setArea(o.name);
                    sync("xa", o.name);
                    setSheet(0);
                  }}
                >
                  {o.title} · {o.name}
                </button>
                {o.address && (
                  <a href={officeSearch(o)} target="_blank" rel="noreferrer">
                    {o.address} ↗
                  </a>
                )}
                <small>{o.label}</small>
                <a href={"tel:" + (o.phone || o.via)}>{o.phone || o.via}</a>
                {typeof o.lat !== "number" && <small className="unpinned">Chưa ghim trên bản đồ</small>}
              </div>
            ))}
            {!matches.length && !visibleOffices.length && (
              <div className="empty">
                <Compass />
                <h3>
                  {savedView
                    ? "Chưa có địa điểm phù hợp"
                    : "Chưa tìm thấy địa điểm"}
                </h3>
                <p>
                  {savedView
                    ? "Chạm biểu tượng lưu trên thẻ địa điểm."
                    : "Thử tên xã cũ hoặc một từ khóa khác."}
                </p>
                <button className="outline" onClick={reset}>
                  Xóa bộ lọc
                </button>
                <Link href="/dong-gop">Đóng góp địa điểm này</Link>
              </div>
            )}
          </div>
        </section>
        <div className="side-foot">
          <Layers size={13} />
          {layers.current && layers.old
            ? "Đang so sánh hai lớp ranh giới"
            : layers.current
              ? "Đang xem ranh giới xã hiện tại"
              : layers.old
                ? "Đang xem ranh giới xã cũ"
                : "Đã ẩn ranh giới xã"}
        </div>
      </aside>
      <section className="map-pane" aria-label="Bản đồ Thăng Bình">
        <ThangBinhMap
          all={all}
          places={matches}
          offices={visibleOffices}
          officeMode={officeMode}
          selected={active}
          onSelect={(p) => choose(p, true)}
          layers={layers}
          setLayers={setLayers}
        />
        {active && (
          <div className="selection panel">
            <button
              className="close"
              onClick={() => select(null)}
              aria-label="Đóng"
            >
              <X size={16} />
            </button>
            <div className="selection-photo">
              <PlacePhoto place={active} />
            </div>
            <div>
              <Badge place={active} />
              <h3>{active.name}</h3>
              <p>
                Xã mới · {active.commune_new}
                {active.commune_old && "　|　Xã cũ · " + active.commune_old}
              </p>
              <small>
                <Ticket size={13} />
                {active.price_range || "Liên hệ"} <Clock3 size={13} />
                {active.opening_hours || "Liên hệ"}
              </small>
              <div className="actions">
                <Link href={"/dia-diem/" + active.slug}>
                  Xem chi tiết <ArrowUpRight size={14} />
                </Link>
                <a href={directions(active)} target="_blank" rel="noreferrer">
                  <Navigation size={13} />
                  Chỉ đường
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
