"use client";
import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Trạng thái điều hướng dùng chung: popped = vừa quay lại/tiến tới bằng lịch sử, depth = số trang đã mở trong phiên này. */
export const nav = { popped: false, depth: 0 };

const popListeners = new Set<() => void>();

// Đăng ký ngay khi nạp mã, trước Next.js: Next vẽ trang cũ ngay trong popstate,
// và trình duyệt gọi theo thứ tự đăng ký nên đăng ký trong useEffect là quá muộn.
if (typeof window !== "undefined") {
  addEventListener("popstate", () => {
    nav.popped = true;
    popListeners.forEach((listener) => listener());
  });
}

/** Gọi listener khi quay lại/tiến tới, trước khi trang cũ hiện ra. Trả về hàm hủy. */
export function onPop(listener: () => void) {
  popListeners.add(listener);
  return () => {
    popListeners.delete(listener);
  };
}

/** Liên kết mở trang khác trong web ở ngay thẻ này; null nếu là liên kết ngoài, tải tệp hoặc mở thẻ mới. */
export function readPageLink(event: MouseEvent) {
  const anchor = (event.target as Element).closest?.("a");
  const hasModifier = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (!anchor?.href || hasModifier || anchor.hasAttribute("download") || anchor.hasAttribute("data-dialog")) {
    return null;
  }
  if (anchor.target && anchor.target !== "_self") {
    return null;
  }
  const url = new URL(anchor.href);
  if (url.origin !== location.origin || /^\/api\/|\/ics$/.test(url.pathname)) {
    return null;
  }
  return { anchor, url };
}

/**
 * Tham số tìm kiếm của chính trang này. Trang đã rời đi vẫn được giữ ẩn để quay lại ngay,
 * nên không được đọc nhầm tham số của trang đang mở (sẽ mất bộ lọc và số trang đang xem).
 */
export function usePageParams() {
  const path = usePathname(),
    params = useSearchParams();
  const [own, setOwn] = useState({ path, params });
  if (own.path === path && own.params !== params) setOwn({ path, params });
  return own.path === path ? params : own.params;
}
