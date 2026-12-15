"use client";

import Link from "next/link";
import { ArrowRight, Map as MapIcon, MapPin, MessageCircle, Plus, Search } from "lucide-react";
import type { Festival, Place } from "@/types/database";
import type { Summary } from "@/lib/guides";
import { categories } from "@/lib/categories";
import { communes } from "@/lib/communes";
import { getPhotoCredit } from "@/lib/photo-credits";
import GuideGrid from "./guide-grid";
import { PlaceGrid, useSavedPlaces } from "./place-grid";
import FoodPicker from "./food-picker";
import TripCards from "./trip-cards";

const cover = "/images/binh-minh.webp";
const featuredSlugs = [
  "bien-binh-minh",
  "phat-vien-dong-duong",
  "mi-quang-ha-lam",
  "ho-dong-tien",
  "lang-mo-duc-tien-hien-lang-tien-chau",
  "cho-do-do",
];

export default function HomeDiscovery({
  summaries,
  all,
  festivals,
}: {
  summaries: Summary[];
  all: Place[];
  festivals: Festival[];
}) {
  const { saved, toggle } = useSavedPlaces();
  const coverCredit = getPhotoCredit(cover);
  const bySlug = new Map(all.map((place) => [place.slug, place]));
  const featured = featuredSlugs.map((slug) => bySlug.get(slug)).filter((place) => place !== undefined);

  return (
    <main className="vt tb-home">
      <section className="tb-cover" aria-labelledby="home-title">
        <img src={cover} alt="Thuyền thúng trên biển Bình Minh lúc mặt trời lên" fetchPriority="high" />
        <div className="tb-cover-copy">
          <p className="tb-cover-region"><MapPin size={15} aria-hidden="true" /> Đà Nẵng · Xứ Quảng</p>
          <h1 id="home-title">Khám phá Thăng Bình <em>Biển, làng quê và di sản</em></h1>
          <p className="tb-cover-intro">Từ chợ cá Bình Minh đến dấu tích Chăm Pa ở Đồng Dương, đi qua sáu xã cùng người địa phương.</p>
          <Link className="btn" href="/kham-pha">Khám phá địa điểm <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        {coverCredit && <a className="tb-cover-credit" href={coverCredit.url} target="_blank" rel="noreferrer">Biển Bình Minh · {coverCredit.by}</a>}
      </section>

      <form className="tb-home-search" action="/kham-pha" role="search" aria-label="Tìm địa điểm ở Thăng Bình">
        <label>
          <span>Tìm theo tên địa điểm, món ăn hoặc tên xã cũ</span>
          <input name="q" type="search" placeholder="Bình Minh, mì Quảng, Hà Lam…" />
        </label>
        <label>
          <span>Trải nghiệm</span>
          <select name="cat">
            <option value="">Tất cả trải nghiệm</option>
            {Object.entries(categories).map(([key, category]) => <option key={key} value={key}>{category.label}</option>)}
          </select>
        </label>
        <button className="btn"><Search size={17} aria-hidden="true" /> Tìm kiếm</button>
      </form>

      <section className="vt-sec tb-communes" aria-labelledby="communes-title">
        <header>
          <h2 id="communes-title">Khám phá sáu xã</h2>
          <Link className="vt-link" href="/ban-do"><MapIcon size={17} aria-hidden="true" /> Xem bản đồ</Link>
        </header>
        <div className="tb-commune-grid">
          {communes.map((commune) => {
            const points = all.filter((place) => place.commune_new === commune.name).length;
            const articles = summaries.filter((guide) => guide.area === commune.name).length;
            const credit = commune.image && getPhotoCredit(commune.image);
            return (
              <article className="tb-commune-card" key={commune.name}>
                <Link className="tb-commune-link" href={`/kham-pha?${new URLSearchParams({ xa: commune.name })}`}>
                  <div className="tb-commune-image">
                    {commune.image
                      ? <img src={commune.image} alt={credit ? credit.description : ""} loading="lazy" decoding="async" />
                      : <MapPin size={28} aria-hidden="true" />}
                  </div>
                  <div className="tb-commune-copy">
                    <h3>{commune.name}</h3>
                    <p>{commune.tagline}</p>
                    <small>{points} địa điểm · {articles} bài viết</small>
                  </div>
                  <ArrowRight className="tb-commune-arrow" size={16} aria-hidden="true" />
                </Link>
                {credit && <a className="tb-commune-credit" href={credit.url} target="_blank" rel="noreferrer">Ảnh · {credit.by}</a>}
              </article>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && <section className="vt-sec">
        <header>
          <h2>Điểm đến nổi bật</h2>
          <Link className="vt-link" href="/kham-pha">Tất cả địa điểm <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        <PlaceGrid places={featured} saved={saved} toggle={toggle} />
        <FoodPicker foods={all.filter((place) => place.category === "food")} />
      </section>}

      <section className="vt-sec">
        <header>
          <h2>Gợi ý lịch trình</h2>
          <Link className="vt-link" href="/lich-trinh">Tất cả lịch trình <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        <TripCards places={all} />
      </section>

      {festivals.length > 0 && <section className="vt-sec">
        <header>
          <h2>Lễ hội và văn hóa</h2>
          <Link className="vt-link" href="/le-hoi">Tất cả lễ hội <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        <div className="fest-mini">
          {festivals.slice(0, 3).map((festival) => (
            <Link key={festival.id} href={`/le-hoi/${festival.slug}`}>
              <small>{festival.when_text.split(". ")[0]}</small>
              <h3>{festival.name}</h3>
              <p>{festival.summary}</p>
              <em>Xem chi tiết <ArrowRight size={15} aria-hidden="true" /></em>
            </Link>
          ))}
        </div>
      </section>}

      <section className="vt-sec">
        <header>
          <h2>Cẩm nang địa phương</h2>
          <Link className="vt-link" href="/cam-nang">Tất cả bài viết <ArrowRight size={16} aria-hidden="true" /></Link>
        </header>
        <GuideGrid items={summaries.slice(0, 3)} />
      </section>

      <section className="home-cta">
        <div>
          <h2>Bạn biết thêm một nơi ở Thăng Bình?</h2>
          <p>Chia sẻ một quán ngon, lối ra biển hoặc câu chuyện về làng bạn.</p>
        </div>
        <div className="home-cta-links">
          <Link className="btn" href="/dong-gop"><Plus size={17} aria-hidden="true" /> Ghi lại một nơi</Link>
          <Link className="outline" href="/cong-dong">
            <MessageCircle size={17} aria-hidden="true" />
            <span className="home-cta-community-label">Xem chia sẻ cộng đồng</span>
            <span className="home-cta-community-short">Cộng đồng</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
