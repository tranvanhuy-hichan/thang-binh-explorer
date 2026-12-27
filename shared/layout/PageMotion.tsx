"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { nav, onPop, readPageLink } from "@/shared/lib/nav";
import { canAnimate, cancelFlight, enterPage, getReadyMain, startFlight } from "@/shared/lib/motion";

/** Hiệu ứng chuyển trang trên điện thoại cho các trang công khai. */
export default function PageMotion() {
  const path = usePathname();
  const lastPath = useRef(path);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = readPageLink(event);
      if (link && link.url.pathname !== location.pathname && canAnimate()) {
        startFlight(link.anchor, link.url.pathname);
      }
    }
    document.addEventListener("click", onClick, true);
    const offPop = onPop(cancelFlight);
    return () => {
      document.removeEventListener("click", onClick, true);
      offPop();
      cancelFlight();
    };
  }, []);

  // Chạy trước khi trình duyệt vẽ, nên nội dung không lóe lên rồi mới ẩn đi.
  useLayoutEffect(() => {
    if (lastPath.current === path) {
      return;
    }
    lastPath.current = path;
    if (nav.popped || path.startsWith("/admin") || !canAnimate()) {
      cancelFlight();
      return;
    }

    let cleanUp: (() => void) | undefined;
    function tryEnter() {
      const main = getReadyMain();
      if (!main) {
        return false;
      }
      cleanUp = enterPage(main);
      return true;
    }
    if (tryEnter()) {
      return () => cleanUp?.();
    }
    // Đang là khung chờ: đợi nội dung thật thay vào.
    const waiting = new MutationObserver(() => {
      if (tryEnter()) {
        waiting.disconnect();
      }
    });
    waiting.observe(document.body, { childList: true, subtree: true });
    return () => {
      waiting.disconnect();
      cleanUp?.();
    };
  }, [path]);

  return null;
}
