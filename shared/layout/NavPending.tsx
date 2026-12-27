"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { nav, onPop, readPageLink } from "@/shared/lib/nav";
import Skeleton from "@/shared/ui/Skeleton";

/** Chờ chừng này rồi mới hiện khung chờ: trang có sẵn trong bộ nhớ sẽ mở thẳng, không nháy. */
const DELAY = 60;

/**
 * Bấm liên kết là hiện ngay khung chờ của trang đích, kể cả khi trang chưa kịp tải trước.
 * Lớp phủ nằm cố định nên không đụng tới vị trí cuộn của trang đang rời đi.
 */
export default function NavPending() {
  const path = usePathname(),
    query = useSearchParams().toString();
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
      // Dùng một lần: đóng hộp thoại cũng là "quay lại", không được kéo về vị trí cũ từ lần trước.
      scrolls.current.delete(here);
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
      const link = readPageLink(e);
      if (!link) return;
      const goesBack = link.anchor.classList.contains("crumbs-back") && nav.depth > 0;
      if (goesBack) return;
      const { url } = link;
      nav.popped = false;
      if (url.pathname + url.search === location.pathname + location.search) return;
      scrolls.current.set(shown.current, scrollY);
      clearTimeout(timer.current);
      // Đổi tab, bộ lọc hay số trang trong cùng một trang: giữ nguyên nội dung, phủ khung chờ lên sẽ thành nháy.
      if (url.pathname === location.pathname) return;
      timer.current = setTimeout(() => {
        setTarget(url.pathname);
        // Mạng hỏng thì trả lại trang cũ thay vì treo khung chờ.
        timer.current = setTimeout(stop, 12000);
      }, DELAY);
    };
    const pop = () => {
      scrolls.current.delete(shown.current);
      stop();
      // Trang cũ hiện nguyên trạng, không chạy lại hiệu ứng xuất hiện.
      document.querySelectorAll("[data-reveal]:not(.shown)").forEach((el) => el.classList.add("in", "shown"));
    };
    document.addEventListener("click", click, true);
    const offPop = onPop(pop);
    addEventListener("pageshow", stop);
    return () => {
      stop();
      document.removeEventListener("click", click, true);
      offPop();
      removeEventListener("pageshow", stop);
    };
  }, []);

  if (!target) return null;
  const admin = /^\/admin(\/|$)/.test(target);
  return (
    <div
      className={
        "nav-pending" +
        (admin ? " adm-content" : "") +
        (target === "/" ? " is-home" : "") +
        (target === "/login" ? " is-login" : "")
      }
    >
      <Skeleton path={target} />
    </div>
  );
}
