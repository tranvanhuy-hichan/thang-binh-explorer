"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { Bookmark, MapPin } from "lucide-react";
import type { Place } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/categories";
import PlacePhoto from "./PlacePhoto";
import Paged, { type Preview } from "@/shared/ui/Paged";
export function PlaceGrid({
  places,
  saved,
  toggle,
  preview,
}: {
  places: Place[];
  saved: string[];
  toggle: (id: string) => void;
  preview?: Preview;
}) {
  const t = useT();

  return (
    <Paged size={12} preview={preview} className="discovery-grid" resetKey={places.map((p) => p.id).join()}>
      {places.map((p) => {
        const category = categories[p.category];
        const Icon = category.icon;
        const marked = saved.includes(p.id);
        return (
          <article className="destination" key={p.id}>
            <Link href={"/dia-diem/" + p.slug}>
              <div className="destination-image">
                <PlacePhoto place={p} />
                <span className="destination-category" style={{ color: category.color }}>
                  <Icon size={12} />
                  {t(category.label)}
                </span>
              </div>
              <div className="destination-copy">
                <div>
                  <MapPin size={13} />
                  {p.commune_new}
                </div>
                <h3>{p.name}</h3>
                <p>{p.short_description}</p>
              </div>
            </Link>
            <button
              className={"mark-place " + (marked ? "marked" : "")}
              aria-label={(marked ? t("Bỏ lưu ") : t("Lưu ")) + p.name}
              aria-pressed={marked}
              onClick={() => toggle(p.id)}
            >
              <Bookmark size={16} fill={marked ? "currentColor" : "none"} />
            </button>
          </article>
        );
      })}
    </Paged>
  );
}
