"use client";
import GuideGrid from "@/components/guide-grid";
import type { Summary } from "@/lib/guides";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  MessageCircle,
  Search,
  Map as MapIcon,
  Plus,
} from "lucide-react";
import type { Place, Festival } from "@/types/database";
import { categories } from "@/lib/categories";
import { communeNames } from "@/lib/communes";
import { useSavedPlaces } from "./place-grid";
import PlacePhoto from "./PlacePhoto";
import FoodPicker from "./food-picker";
import TripCards from "./trip-cards";
import ExpPanels from "./ExpPanels";
import CountUp from "./CountUp";
const slides = [
  ["/images/binh-minh.webp", "Biển Bình Minh"],
  ["/images/dong-tien.webp", "Hồ Đông Tiển"],
  ["/images/ruoc-co.webp", "Lễ rước Cộ Bà Chợ Được"],
  ["/images/cho-do-do.webp", "Chợ Đo Đo"],
];
const experiences = [
  [
    "food",
    "Ăn uống",
    "Mì Quảng, bánh đập, quà quê và những quán chỉ người địa phương biết.",
    "/images/noodles.webp",
  ],
  [
    "tourism",
    "Du lịch",
    "Bãi biển, sông nước và làng chài buổi bình minh.",
    "/images/thuyen-thung.webp",
  ],
  [
    "historical",
    "Di tích",
    "Dấu tích Chăm Pa, căn cứ cách mạng và ký ức vùng đất.",
    "/images/temple.webp",
  ],
  [
    "entertainment",
    "Vui chơi",
    "Đạp xe đường làng, ngắm ruộng và dã ngoại cuối tuần.",
    "/images/dong-tien.webp",
  ],
] as const;
export default function HomeDiscovery({
  summaries,
  all,
  festivals,
  noteCount,
  people,
}: {
  summaries: Summary[];
  all: Place[];
  festivals: Festival[];
  noteCount: number;
  people: number;
}) {
  const { saved, toggle } = useSavedPlaces(),
    [i, setI] = useState(0),
    rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 10000);
    return () => clearInterval(t);
  }, []);
  const scroll = (d: number) =>
    rail.current?.scrollBy({
      left: d * Math.min(900, innerWidth * 0.7),
      behavior: "smooth",
    });
  return (
    <main className="vt">
      <section className="vt-hero">
        {slides.map(([src], n) => (
          <img
            key={src}
            src={src}
            alt=""
            className={n === i ? "on" : ""}
            fetchPriority={n === 0 ? "high" : "auto"}
          />
        ))}
        <div className="vt-hero-shade" />
        <div className="vt-hero-copy">
          <h1>
            Khám phá Thăng Bình
            <br />
            <em>cùng người địa phương</em>
          </h1>
          <p>
            Từ phiên chợ cá lúc bình minh đến những hàng mì trong làng, tìm nơi
            ghé qua những câu chuyện người dân kể.
          </p>
        </div>
        <div className="vt-hero-ctl">
          <span>{slides[i][1]}</span>
          <div>
            <button
              aria-label="Ảnh trước"
              onClick={() => setI((i + slides.length - 1) % slides.length)}
            >
              <ChevronLeft size={18} />
            </button>
            {slides.map((_, n) => (
              <i key={n} className={n === i ? "on" : ""} />
            ))}
            <button
              aria-label="Ảnh tiếp theo"
              onClick={() => setI((i + 1) % slides.length)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
      <form className="vt-search" action="/kham-pha">
        <h2>Bạn muốn đi đâu?</h2>
        <label>
          <span>Xã</span>
          <select name="xa" defaultValue="">
            <option value="">Tất cả các xã</option>
            {communeNames.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Trải nghiệm</span>
          <select name="cat" defaultValue="">
            <option value="">Tất cả</option>
            {Object.entries(categories).map(([k, c]) => (
              <option key={k} value={k}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Từ khóa</span>
          <input name="q" placeholder="Mì Quảng, biển, chợ…" />
        </label>
        <button>
          <Search size={17} />
          Khám phá
        </button>
      </form>
      <div className="vt-quick">
        <FoodPicker foods={all.filter((p) => p.category === "food")} />
        <p className="sb-count">
          <b>
            <CountUp to={all.length} />
          </b>{" "}
          nơi ·{" "}
          <b>
            <CountUp to={6} />
          </b>{" "}
          xã ·{" "}
          <b>
            <CountUp to={noteCount} />
          </b>{" "}
          chia sẻ ·{" "}
          <b>
            <CountUp to={people} />
          </b>{" "}
          người đóng góp
        </p>
      </div>
      <section className="vt-sec" data-reveal>
        <header>
          <div>
            <h2>Điểm đến nổi bật</h2>
            <p>Những nơi nên ghé khi về với vùng đất này.</p>
          </div>
          <div className="vt-ctl">
            <button aria-label="Cuộn trái" onClick={() => scroll(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button aria-label="Cuộn phải" onClick={() => scroll(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </header>
        <div className="vt-rail" ref={rail} data-stagger data-reveal>
          {all.map((p, i) => {
            const on = saved.includes(p.id);
            return (
              <article key={p.id} style={{ "--i": i } as React.CSSProperties}>
                <Link href={"/dia-diem/" + p.slug}>
                  <div className="vt-img">
                    <PlacePhoto place={p} />
                  </div>
                  <small>
                    {categories[p.category].label} · {p.commune_new}
                  </small>
                  <h3>{p.name}</h3>
                  <p>{p.short_description}</p>
                  <span className="vt-by">Ghi bởi {p.contributor_name}</span>
                </Link>
                <button
                  className={on ? "on" : ""}
                  aria-pressed={on}
                  aria-label={(on ? "Bỏ lưu " : "Lưu ") + p.name}
                  onClick={() => toggle(p.id)}
                >
                  <Bookmark size={17} fill={on ? "currentColor" : "none"} />
                </button>
              </article>
            );
          })}
        </div>
      </section>
      <section className="vt-sec">
        <header>
          <div>
            <h2>Cẩm nang Thăng Bình</h2>
          </div>
          <Link className="vt-link" href="/cam-nang">
            Tất cả bài viết →
          </Link>
        </header>
        <GuideGrid items={summaries.slice(0, 3)} />
        <Link className="outline" href="/co-quan">
          Tra cứu cơ quan và số điện thoại xã →
        </Link>
      </section>
      <section className="vt-sec" data-reveal>
        <header>
          <div>
            <h2>Lễ hội và văn hóa</h2>
            <p>Mùa xuân ở chợ Được, mùa cầu ngư ở làng chài Bình Minh.</p>
          </div>
          <Link className="vt-link" href="/le-hoi">
            Tất cả lễ hội <ArrowRight size={16} />
          </Link>
        </header>
        <div className="fest-mini" data-stagger data-reveal>
          {festivals.map((f, i) => (
            <Link
              key={f.id}
              href={"/le-hoi/" + f.slug}
              style={{ "--i": i } as React.CSSProperties}
            >
              <small>{f.when_text.split(". ")[0]}</small>
              <h3>{f.name}</h3>
              <p>{f.summary}</p>
              <em>
                Xem chi tiết <ArrowRight size={15} />
              </em>
            </Link>
          ))}
        </div>
      </section>
      <section className="vt-sec vt-grey" data-reveal>
        <header>
          <div>
            <h2>Trải nghiệm tại Thăng Bình</h2>
            <p>Chọn một trải nghiệm để tìm những điểm dừng phù hợp.</p>
          </div>
        </header>
        <ExpPanels
          items={experiences.map(([key, title, text, img]) => ({
            key,
            title,
            text,
            img,
          }))}
        />
      </section>
      <section className="vt-sec" data-reveal>
        <header>
          <div>
            <h2>Gợi ý lịch trình</h2>
            <p>Đi nửa ngày hay cả ngày, đều có sẵn từng điểm dừng.</p>
          </div>
          <Link className="vt-link" href="/lich-trinh">
            Tất cả lịch trình <ArrowRight size={16} />
          </Link>
        </header>
        <TripCards places={all} />
      </section>
      <section className="home-cta" data-reveal>
        <div>
          <p className="sb-eyebrow">Cùng ghi lại Thăng Bình</p>
          <h2>Bạn biết một nơi mà du khách chưa biết?</h2>
          <p>
            Quán ngon, lối ra biển, chuyện làng… Ghi lại để người đến sau đỡ
            lạc.
          </p>
        </div>
        <div className="home-cta-links">
          <Link className="btn" href="/dong-gop">
            <Plus size={17} />
            Ghi lại một nơi
          </Link>
          <Link className="outline" href="/cong-dong">
            <MessageCircle size={16} />
            Viết chia sẻ
          </Link>
          <Link className="outline" href="/ban-do">
            <MapIcon size={16} />
            Xem bản đồ
          </Link>
          <Link className="outline" href="/cua-toi">
            <Bookmark size={16} />
            Danh sách của tôi
          </Link>
        </div>
      </section>
    </main>
  );
}
