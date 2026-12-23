"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { nav } from "@/lib/nav";

/** Hiệu ứng cuộn nhẹ nhàng: thanh tiến độ GPU-composited, hiện dần nội dung, đổ bóng thanh đầu trang. */
export default function ScrollFX() {
  const path = usePathname();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    let lastScrolled = false;

    const tick = () => {
      raf = 0;
      const y = scrollY;
      const h = root.scrollHeight - innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`;
      }

      const isScrolled = y > 8;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        root.classList.toggle("scrolled", isScrolled);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [path]);

  useEffect(() => {
    // "shown" khóa hiệu ứng sau khi chạy xong, để trang được giữ lại không chạy lại lúc hiện ra.
    const show = (e: Element) => {
      if (nav.popped) return e.classList.add("in", "shown");
      e.classList.add("in");
      setTimeout(() => e.classList.add("shown"), 2500);
    };
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      document.querySelectorAll("[data-reveal]").forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            show(en.target);
            io.unobserve(en.target);
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.01 },
    );

    const watch = (el: Element) => {
      if (el.classList.contains("in")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < innerHeight * 1.05 && rect.bottom > 0) {
        show(el);
      } else {
        io.observe(el);
      }
    };

    document.querySelectorAll("[data-reveal]").forEach(watch);

    const mo = new MutationObserver((list) => {
      for (const m of list) {
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches("[data-reveal]")) watch(n);
          n.querySelectorAll("[data-reveal]").forEach(watch);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);

  return <div ref={barRef} className="progress" aria-hidden="true" />;
}
