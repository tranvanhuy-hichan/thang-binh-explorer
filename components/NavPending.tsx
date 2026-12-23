"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { nav } from "@/lib/nav";
import Skeleton from "./Skeleton";

/** Chờ chừng này rồi mới hiện khung chờ: trang có sẵn trong bộ nhớ sẽ mở thẳng, không nháy. */
const DELAY = 60;

/**
 * Bấm liên kết là hiện ngay khung chờ của trang đích, kể cả khi trang chưa kịp tải trước.
 * Lớp phủ nằm cố định nên không đụng tới vị trí cuộn của trang đang rời đi.
 */
export default function NavPending() {
  const path = usePathname(), query = useSearchParams().toString();
  const here = path + (query ? "?" + query : "");
  const [target, setTarget] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrolls = useRef(new Map<string, number>());
  const shown = useRef(here);
  const lastPath = useRef(path);

  // Trang đích đã vào: cất khung chờ và (nếu là quay lại) đặt đúng chỗ đang đọc trước khi trình duyệt vẽ.
  useLayoutEffect(() => {
    clearTimeout(timer.current);
    setTarget("");
    if (shown.current === here) return;
    shown.current = here;
    if (nav.popped) {
      const y = scrolls.current.get(here);
      if (y !== undefined && Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: "instant" });
    }
    if (lastPath.current !== path) {
      lastPath.current = path;
      nav.depth = Math.max(0, nav.depth + (nav.popped ? -1 : 1));
    }
  }, [here, path]);

  useEffect(() => {
    const stop = () => {
      clearTimeout(timer.current);
      setTarget("");
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a?.href || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.classList.contains("crumbs-back") && nav.depth > 0) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || /^\/api\/|\/ics$/.test(url.pathname)) return;
      nav.popped = false;
      if (url.pathname + url.search === location.pathname + location.search) return;
      scrolls.current.set(shown.current, scrollY);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setTarget(url.pathname);
        // Mạng hỏng thì trả lại trang cũ thay vì treo khung chờ.
        timer.current = setTimeout(stop, 12000);
      }, DELAY);
    };
    const pop = () => {
      nav.popped = true;
      scrolls.current.delete(shown.current);
      stop();
      // Trang cũ hiện nguyên trạng, không chạy lại hiệu ứng xuất hiện.
      document.querySelectorAll("[data-reveal]:not(.shown)").forEach((el) => el.classList.add("in", "shown"));
    };
    document.addEventListener("click", click, true);
    addEventListener("popstate", pop);
    addEventListener("pageshow", stop);
    return () => {
      stop();
      document.removeEventListener("click", click, true);
      removeEventListener("popstate", pop);
      removeEventListener("pageshow", stop);
    };
  }, []);

  if (!target) return null;
  const admin = /^\/admin(\/|$)/.test(target);
  return (
    <div className={"nav-pending" + (admin ? " adm-content" : "") + (target === "/" ? " is-home" : "")}>
      <Skeleton path={target} />
    </div>
  );
}
