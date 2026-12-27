"use client";
import { useT } from "@/shared/i18n/client";
import { useEffect, useState } from "react";
import { track } from "@/shared/lib/track";
import Link from "next/link";
import { Bookmark, MapPin } from "lucide-react";
import type { Place } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/models/categories";
import PlacePhoto from "./PlacePhoto";
import Paged, { type Preview } from "@/shared/ui/Paged";
export function useSavedPlaces() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    function read() {
      try {
        const value = JSON.parse(localStorage.getItem("tb-saved") || "[]");
        if (Array.isArray(value)) setSaved(value.filter((id): id is string => typeof id === "string"));
      } catch {}
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  function toggle(id: string) {
    let current = saved;
    try {
      const stored = JSON.parse(localStorage.getItem("tb-saved") || "[]");
      if (Array.isArray(stored)) current = stored;
    } catch {}
    if (!current.includes(id)) track("save", id);
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setSaved(next);
    try {
      localStorage.setItem("tb-saved", JSON.stringify(next));
    } catch {}
  }
  function write(next: string[]) {
    setSaved(next);
    try {
      localStorage.setItem("tb-saved", JSON.stringify(next));
    } catch {}
  }
  function move(id: string, dir: -1 | 1) {
    const i = saved.indexOf(id),
      j = i + dir;
    if (i < 0 || j < 0 || j >= saved.length) return;
    const next = [...saved];
    [next[i], next[j]] = [next[j], next[i]];
    write(next);
  }
  return { saved, toggle, move, clear: () => write([]) };
}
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
        const c = categories[p.category],
          Icon = c.icon;
        const marked = saved.includes(p.id);
        return (
          <article className="destination" key={p.id}>
            <Link href={"/dia-diem/" + p.slug}>
              <div className="destination-image">
                <PlacePhoto place={p} />
                <span className="destination-category" style={{ color: c.color }}>
                  <Icon size={12} />
                  {t(c.label)}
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
