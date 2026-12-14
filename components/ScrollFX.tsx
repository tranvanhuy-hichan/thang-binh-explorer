"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
/** Hiệu ứng cuộn: hiện dần nội dung, thanh tiến độ, parallax, đổ bóng thanh đầu trang. Tôn trọng chế độ giảm chuyển động. */
export default function ScrollFX() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = scrollY,
        h = root.scrollHeight - innerHeight;
      root.style.setProperty("--sy", String(Math.min(y, 1400)));
      root.style.setProperty("--p", h > 0 ? String(Math.min(1, y / h)) : "0");
      root.classList.toggle("scrolled", y > 8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    const show = (e: Element) => e.classList.add("in");
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      document.querySelectorAll("[data-reveal]").forEach(show);
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            show(en.target);
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    const watch = (el: Element) => {
      if (!el.classList.contains("in")) io.observe(el);
    };
    document.querySelectorAll("[data-reveal]").forEach(watch);
    // Phần tử xuất hiện sau (lọc danh sách, nội dung tải muộn) cũng được theo dõi.
    const mo = new MutationObserver((list) =>
      list.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches("[data-reveal]")) watch(n);
          n.querySelectorAll("[data-reveal]").forEach(watch);
        }),
      ),
    );
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);
  return <div className="progress" aria-hidden="true" />;
}
