"use client";
import { useEffect } from "react";

/** Tắt màn hình khởi động khi trang đã sẵn sàng, tối thiểu hiện ~0,8 giây để không nháy. */
export default function SplashGate() {
  useEffect(() => {
    const el = document.getElementById("splash");
    if (!el) return;
    const wait = Math.max(0, 800 - performance.now());
    const t = setTimeout(() => {
      el.classList.add("done");
      setTimeout(() => el.remove(), 600);
    }, wait);
    return () => clearTimeout(t);
  }, []);
  return null;
}
