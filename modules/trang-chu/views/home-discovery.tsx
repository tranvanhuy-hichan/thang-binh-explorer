"use client";
import type { Itinerary } from "@/modules/lich-trinh/models/itineraries";
import { useT } from "@/shared/i18n/client";

import Link from "next/link";
import Form from "next/form";
import HeroImg from "@/shared/ui/HeroImg";
import { photo } from "@/shared/lib/img";
import {
  CloudSun,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Map as MapIcon,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Festival, Place } from "@/shared/types/database";
import type { Summary } from "@/modules/cam-nang/models/guide.model";
import { categories } from "@/modules/dia-diem/models/categories";
import { festivalView } from "@/modules/le-hoi/models/festival-meta";
import { nextOccurrence } from "@/modules/le-hoi/models/events";
import GuideGrid from "@/modules/cam-nang/views/guide-grid";
import { PlaceGrid, useSavedPlaces } from "@/modules/dia-diem/views/place-grid";
import FoodPicker from "./food-picker";
import TripCards from "@/modules/lich-trinh/views/trip-cards";
import { useSite } from "@/shared/content/site-context";

export default function HomeDiscovery({
  summaries,
  all,
  festivals,
  itineraries,
}: {
  summaries: Summary[];
  all: Place[];
  festivals: Festival[];
  itineraries: Itinerary[];
}) {
  const t = useT();
  const site = useSite();
  const cover = site.banners.home?.image ?? "";

  const { saved, toggle } = useSavedPlaces();
  const coverCredit = site.images[cover];
  const bySlug = new Map(all.map((place) => [place.slug, place]));
  // Thứ tự đã được máy chủ xáo trộn, nên mỗi lần tải trang là một lựa chọn khác.
  const featured = all.filter((place) => place.featured);
  const picks = all.filter((place) => place.images.length > 0).slice(0, 12);

  return (
    <main className="vt tb-home">
      <section className="hm-hero" aria-labelledby="home-title">
        <HeroImg
          className="hm-bg"
          src={cover}
          position={site.banners.home?.crop}
          alt={t("Thuyền đánh cá và thuyền thúng trên biển dưới bầu trời ráng cam")}
        />
        <div className="hm-shade" />
        <div className="hm-inner">
          <p className="tet-greet">{t("Chúc mừng năm mới 2027")}</p>
          <h1 id="home-title">
            {t("Thăng Bình –")}
            <br />
            {t("biển xanh, làng quê,")} <em>{t("di sản.")}</em>
          </h1>
          <p className="hm-sub">{t(site.texts["home-hero"] ?? "")}</p>

          <Form className="hm-search" action="/kham-pha" role="search" aria-label={t("Tìm địa điểm ở Thăng Bình")}>
            <div className="hm-search-top">
              <div className="hm-tabs">
                <span className="hm-tab on">
                  <MapPin size={15} aria-hidden="true" /> {t("Tìm địa điểm")}
                </span>
                <Link className="hm-tab" href="/ban-do">
                  <MapIcon size={15} aria-hidden="true" /> {t("Xem bản đồ")}
                </Link>
                <Link className="hm-tab" href="/tien-ich">
                  <CloudSun size={15} aria-hidden="true" /> {t("Tiện ích")}
                </Link>
              </div>
              <div className="hm-suggest">
                <span>{t("Gợi ý:")}</span>
                {["Bình Minh", "Mì Quảng", "Hà Lam", "Đồng Dương", "Chợ Được"].map((q) => (
                  <Link key={q} href={`/kham-pha?${new URLSearchParams({ q })}`}>
                    {q}
                  </Link>
                ))}
              </div>
            </div>
            <div className="hm-search-row">
              <label className="hm-field hm-field-q">
                <Search size={17} aria-hidden="true" />
                <input
                  name="q"
                  type="search"
                  placeholder={t("Bình Minh, mì Quảng, Hà Lam…")}
                  aria-label={t("Tìm theo tên địa điểm, món ăn hoặc tên xã cũ")}
                />
              </label>
              <label className="hm-field">
                <small>{t("Trải nghiệm")}</small>
                <select name="cat" defaultValue="">
                  <option value="">{t("Tất cả")}</option>
                  {Object.entries(categories).map(([key, category]) => (
                    <option key={key} value={key}>
                      {t(category.label)}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <label className="hm-field">
                <small>{t("Xã")}</small>
                <select name="xa" defaultValue="">
                  <option value="">{t("Tất cả sáu xã")}</option>
                  {site.communes.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <button className="hm-go">{t("Tìm kiếm")}</button>
            </div>
          </Form>

          {featured.length > 0 && (
            <div className="hm-strip">
              <div className="hm-strip-head">
                <h2>{t("Điểm đến nổi bật")}</h2>
                <Link href="/kham-pha">{t("Xem tất cả")}</Link>
              </div>
              <div className="hm-strip-row">
                {featured.slice(0, 4).map((place) => (
                  <Link key={place.id} className="hm-card" href={`/dia-diem/${place.slug}`}>
                    {place.images[0] && (
                      <img src={photo(place.images[0], 640)} alt="" loading="lazy" decoding="async" />
                    )}
                    <span className="hm-card-copy">
                      <b>{place.name}</b>
                      <small>
                        {t(categories[place.category].label)}
                        <i>{t("Xã {commune_new}", { commune_new: place.commune_new })}</i>
                      </small>
                    </span>
                  </Link>
                ))}
                <div className="hm-trust">
                  <div>
                    <ShieldCheck size={18} aria-hidden="true" />
                    <b>{t("Có nguồn tham khảo")}</b>
                  </div>
                  <div>
                    <MapIcon size={18} aria-hidden="true" />
                    <b>{t("Bản đồ sáu xã")}</b>
                  </div>
                  <div>
                    <Users size={18} aria-hidden="true" />
                    <b>{t("Người địa phương chia sẻ")}</b>
                  </div>
                  <div>
                    <CalendarDays size={18} aria-hidden="true" />
                    <b>{t("Lễ hội theo mùa")}</b>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {coverCredit && (
          <a className="hm-credit" href={coverCredit.url} target="_blank" rel="noreferrer">
            {t("Ảnh · {by}", { by: coverCredit.by })}
          </a>
        )}
      </section>

      <section className="vt-sec tb-communes" aria-labelledby="communes-title">
        <header>
          <h2 id="communes-title">{t("Khám phá sáu xã")}</h2>
          <Link className="vt-link" href="/ban-do">
            <MapIcon size={17} aria-hidden="true" /> {t("Xem bản đồ")}
          </Link>
        </header>
        <div className="tb-commune-grid">
          {site.communes.map((commune) => {
            const points = all.filter((place) => place.commune_new === commune.name).length;
            const articles = summaries.filter((guide) => guide.area === commune.name).length;
            const credit = commune.image && site.images[commune.image];
            return (
              <article className="tb-commune-card" key={commune.name}>
                <Link className="tb-commune-link" href={`/kham-pha?${new URLSearchParams({ xa: commune.name })}`}>
                  <div className="tb-commune-image">
                    {commune.image ? (
                      <img
                        src={photo(commune.image, 640)}
                        alt={credit ? t(credit.description) : ""}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <MapPin size={28} aria-hidden="true" />
                    )}
                  </div>
                  <div className="tb-commune-copy">
                    <h3>{commune.name}</h3>
                    <p>{t(commune.tagline)}</p>
                    <small>{t("{points} địa điểm · {articles} bài viết", { points, articles })}</small>
                  </div>
                  <ArrowRight className="tb-commune-arrow" size={16} aria-hidden="true" />
                </Link>
                {credit && (
                  <a className="tb-commune-credit" href={credit.url} target="_blank" rel="noreferrer">
                    {t("Ảnh · {by}", { by: credit.by })}
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {picks.length > 0 && (
        <section className="vt-sec">
          <header>
            <h2>{t("Địa điểm nên ghé")}</h2>
            <Link className="vt-link" href="/kham-pha">
              {t("Tất cả địa điểm")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>
          <PlaceGrid places={picks} saved={saved} toggle={toggle} preview={{ wide: 2, narrow: 3 }} />
          <FoodPicker foods={all.filter((place) => place.category === "food")} />
        </section>
      )}

      <section className="vt-sec">
        <header>
          <h2>{t("Gợi ý lịch trình")}</h2>
          <Link className="vt-link" href="/lich-trinh">
            {t("Tất cả lịch trình")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <TripCards places={all} itineraries={itineraries} />
      </section>

      {festivals.length > 0 && (
        <section className="vt-sec">
          <header>
            <h2>{t("Lễ hội và văn hóa")}</h2>
            <Link className="vt-link" href="/le-hoi">
              {t("Tất cả lễ hội")} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>
          <div className="fv-grid fv-home">
            {[...festivals]
              .sort((a, b) => (nextOccurrence(a)?.daysLeft ?? 999) - (nextOccurrence(b)?.daysLeft ?? 999))
              .slice(0, 4)
              .map((festival) => {
                const v = festivalView(festival, site.banners["place-default"]?.image);
                const next = nextOccurrence(festival);
                return (
                  <Link key={festival.id} className="fv-card" href={`/le-hoi/${festival.slug}`}>
                    <div className="fv-card-img">
                      <img
                        src={photo(v.image, 640)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: v.position }}
                      />
                      {v.cal && <span className="fv-chip">{t(v.cal)}</span>}
                    </div>
                    <div className="fv-card-body">
                      <h3>{festival.name}</h3>
                      <p>{festival.summary}</p>
                      <ul className="fv-meta">
                        <li>
                          <CalendarDays size={15} aria-hidden="true" />
                          {t(v.short)}
                        </li>
                        {next && (
                          <li>
                            <b>
                              {next.ongoing
                                ? t("Đang diễn ra")
                                : next.daysLeft === 1
                                  ? t("Ngày mai")
                                  : t("Còn {n} ngày", { n: next.daysLeft })}
                            </b>
                          </li>
                        )}
                        <li>
                          <MapPin size={15} aria-hidden="true" />
                          {v.commune ? t("Xã {name}", { name: v.commune }) : v.place}
                        </li>
                      </ul>
                      <em>
                        {t("Xem chi tiết")} <ArrowRight size={15} aria-hidden="true" />
                      </em>
                    </div>
                  </Link>
                );
              })}
          </div>
        </section>
      )}

      <section className="vt-sec">
        <header>
          <h2>{t("Cẩm nang địa phương")}</h2>
          <Link className="vt-link" href="/cam-nang">
            {t("Tất cả bài viết")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </header>
        <GuideGrid items={summaries.slice(0, 8)} preview={{ wide: 1, narrow: 2 }} />
      </section>
    </main>
  );
}
