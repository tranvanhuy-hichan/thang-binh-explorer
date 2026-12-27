import type { Festival } from "@/shared/types/database";

/** Các trường hiển thị của lễ hội. `fallback` là ảnh mặc định khi lễ hội chưa có ảnh. */
export function festivalView(f: Festival, fallback = "") {
  return {
    image: f.images[0] || fallback,
    position: f.image_position || "center",
    short: f.short_when || f.when_text.split(/\.\s/)[0],
    cal: f.event_calendar === "lunar" ? "Âm lịch" : f.event_calendar === "solar" ? "Dương lịch" : null,
    commune: f.commune_new,
    place: f.location_text,
  };
}
