"use client";
import { mediaUrl } from "@/lib/media";

import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, Map as MapIcon, MapPin, MessageCircle, Plus, Search, ShieldCheck, Users } from "lucide-react";
import type { Festival, Place } from "@/types/database";
import type { Summary } from "@/lib/guides";
import { categories } from "@/lib/categories";
import { communes } from "@/lib/communes";
import { getPhotoCredit } from "@/lib/photo-credits";
import { festivalView } from "@/lib/festival-meta";
import GuideGrid from "./guide-grid";
import { PlaceGrid, useSavedPlaces } from "./place-grid";
import FoodPicker from "./food-picker";
import TripCards from "./trip-cards";

const cover = mediaUrl("/images/binh-minh.webp");
const featuredSlugs = [
  "bien-binh-minh",
  "phat-vien-dong-duong",
  "mi-quang-ha-lam",
  "ho-dong-tien",
  "lang-mo-duc-tien-hien-lang-tien-chau",
  "cho-do-do",
  "lang-mam-cua-khe",
  "lang-nghe-huong-quan-huong",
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
      <section className="hm-hero" aria-labelledby="home-title">
        <img className="hm-bg" src={cover} alt="Thuyền thúng trên biển Bình Minh lúc mặt trời lên" fetchPriority="high" />
        <div className="hm-shade" />
        <div className="hm-inner">
          <h1 id="home-title">
            Thăng Bình –<br />biển xanh, làng quê, <em>di sản.</em>
          </h1>
          <p className="hm-sub">Từ chợ cá Bình Minh đến dấu tích Chăm Pa ở Đồng Dương, đi qua sáu xã cùng người địa phương.</p>

          <form className="hm-search" action="/kham-pha" role="search" aria-label="Tìm địa điểm ở Thăng Bình">
            <div className="hm-search-top">
              <div className="hm-tabs">
                <span className="hm-tab on"><MapPin size={15} aria-hidden="true" /> Tìm địa điểm</span>
                <Link className="hm-tab" href="/ban-do"><MapIcon size={15} aria-hidden="true" /> Xem bản đồ</Link>
              </div>
              <div className="hm-suggest">
                <span>Gợi ý:</span>
                {["Bình Minh", "Mì Quảng", "Hà Lam", "Đồng Dương", "Chợ Được"].map((q) => (
                  <Link key={q} href={`/kham-pha?${new URLSearchParams({ q })}`}>{q}</Link>
                ))}
              </div>
            </div>
            <div className="hm-search-row">
              <label className="hm-field hm-field-q">
                <Search size={17} aria-hidden="true" />
                <input name="q" type="search" placeholder="Bình Minh, mì Quảng, Hà Lam…" aria-label="Tìm theo tên địa điểm, món ăn hoặc tên xã cũ" />
              </label>
              <label className="hm-field">
                <small>Trải nghiệm</small>
                <select name="cat" defaultValue="">
                  <option value="">Tất cả</option>
                  {Object.entries(categories).map(([key, category]) => <option key={key} value={key}>{category.label}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <label className="hm-field">
                <small>Xã</small>
                <select name="xa" defaultValue="">
                  <option value="">Tất cả sáu xã</option>
                  {communes.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <button className="hm-go">Tìm kiếm</button>
            </div>
          </form>

          {featured.length > 0 && (
            <div className="hm-strip">
              <div className="hm-strip-head">
                <h2>Điểm đến nổi bật</h2>
                <Link href="/kham-pha">Xem tất cả</Link>
              </div>
              <div className="hm-strip-row">
                {featured.slice(0, 4).map((place) => (
                  <Link key={place.id} className="hm-card" href={`/dia-diem/${place.slug}`}>
                    {place.images[0] && <img src={place.images[0]} alt="" loading="lazy" decoding="async" />}
                    <span className="hm-card-copy">
                      <b>{place.name}</b>
                      <small>{categories[place.category].label}<i>Xã {place.commune_new}</i></small>
                    </span>
                  </Link>
                ))}
                <div className="hm-trust">
                  <div><ShieldCheck size={18} aria-hidden="true" /><b>Có nguồn tham khảo</b></div>
                  <div><MapIcon size={18} aria-hidden="true" /><b>Bản đồ sáu xã</b></div>
                  <div><Users size={18} aria-hidden="true" /><b>Người địa phương chia sẻ</b></div>
                  <div><CalendarDays size={18} aria-hidden="true" /><b>Lễ hội theo mùa</b></div>
                </div>
              </div>
            </div>
          )}
        </div>
        {coverCredit && <a className="hm-credit" href={coverCredit.url} target="_blank" rel="noreferrer">Ảnh · {coverCredit.by}</a>}
      </section>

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
          <h2>Địa điểm nên ghé</h2>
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
        <div className="fv-grid fv-home">
          {festivals.slice(0, 4).map((festival) => {
            const v = festivalView(festival);
            return (
              <Link key={festival.id} className="fv-card" href={`/le-hoi/${festival.slug}`}>
                <div className="fv-card-img">
                  <img src={v.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: v.position }} />
                  {v.cal && <span className="fv-chip">{v.cal}</span>}
                </div>
                <div className="fv-card-body">
                  <h3>{festival.name}</h3>
                  <p>{festival.summary}</p>
                  <ul className="fv-meta">
                    <li><CalendarDays size={15} aria-hidden="true" />{v.short}</li>
                    <li><MapPin size={15} aria-hidden="true" />{v.place}</li>
                  </ul>
                  <em>Xem chi tiết <ArrowRight size={15} aria-hidden="true" /></em>
                </div>
              </Link>
            );
          })}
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
