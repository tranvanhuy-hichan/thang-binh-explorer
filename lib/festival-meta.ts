import type { Festival } from "@/types/database";

type Meta = { image: string; short: string; cal: string; position?: string };

const meta: Record<string, Meta> = {
  "le-hoi-ba-cho-duoc": { image: "/images/ruoc-co.webp", short: "10 – 11 tháng Giêng", cal: "Âm lịch" },
  "le-hoi-cau-ngu-binh-minh": { image: "/images/binh-minh.webp", short: "Mùng 4 – rằm tháng Giêng", cal: "Âm lịch", position: "center 60%" },
  "dua-thuyen-song-truong-giang": { image: "/images/song-truong-giang.webp", short: "Sáng 11 tháng Giêng", cal: "Âm lịch" },
  "le-hoi-van-hoa-mien-bien": { image: "/images/bien-lang-ong.webp", short: "1/4, hai năm một lần", cal: "Dương lịch" },
};

export function festivalView(f: Festival) {
  const m = meta[f.slug];
  return {
    image: f.images[0] || m?.image || "/images/song-truong-giang.webp",
    position: m?.position ?? "center",
    short: m?.short ?? f.when_text.split(/\.\s/)[0],
    cal: m?.cal ?? null,
    place: f.commune_new ? "Xã " + f.commune_new : f.location_text,
  };
}
