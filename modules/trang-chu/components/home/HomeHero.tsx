"use client";
import Form from "next/form";
import Link from "next/link";
import { CalendarDays, ChevronDown, CloudSun, Map as MapIcon, MapPin, Search, ShieldCheck, Users } from "lucide-react";
import { categories } from "@/modules/dia-diem/categories";
import { useSite } from "@/shared/content/site-context";
import HeroImg from "@/shared/ui/HeroImg";
import { photo } from "@/shared/lib/img";
import type { Place } from "@/shared/types/database";
import { useT } from "@/shared/i18n/client";

export default function HomeHero({ featured }: { featured: Place[] }) {
  const t = useT();
  const site = useSite();
  const cover = site.banners.home?.image ?? "";
  const coverCredit = site.images[cover];
  return (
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
                  {place.images[0] && <img src={photo(place.images[0], 640)} alt="" loading="lazy" decoding="async" />}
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
  );
}
