"use client";
import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Trạng thái điều hướng dùng chung: popped = vừa quay lại/tiến tới bằng lịch sử, depth = số trang đã mở trong phiên này. */
export const nav = { popped: false, depth: 0 };

/**
 * Tham số tìm kiếm của chính trang này. Trang đã rời đi vẫn được giữ ẩn để quay lại ngay,
 * nên không được đọc nhầm tham số của trang đang mở (sẽ mất bộ lọc và số trang đang xem).
 */
export function usePageParams() {
  const path = usePathname(), params = useSearchParams();
  const [own, setOwn] = useState({ path, params });
  if (own.path === path && own.params !== params) setOwn({ path, params });
  return own.path === path ? params : own.params;
}
