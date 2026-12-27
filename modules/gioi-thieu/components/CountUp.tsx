"use client";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/shared/lib/nav";
/** Đếm số từ 0 đến giá trị khi phần tử xuất hiện trên màn hình. */
export default function CountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 1400,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null),
    ran = useRef(false),
    [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || ran.current || nav.popped || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setV(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        ran.current = true;
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / duration);
          setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setV(to);
    };
  }, [to, duration]);
  return (
    <span ref={ref}>
      {prefix}
      {new Intl.NumberFormat("vi-VN").format(v)}
      {suffix}
    </span>
  );
}
