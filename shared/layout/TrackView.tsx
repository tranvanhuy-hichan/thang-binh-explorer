"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/shared/lib/track";

export default function TrackView() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || /^\/(admin|login)/.test(path)) return;
    track("view", path);
    // Bấm "Chỉ đường" ở trang địa điểm được đếm riêng qua thuộc tính data-track.
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-track]");
      if (el?.dataset.track) track("directions", el.dataset.track);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [path]);
  return null;
}
