"use client";
import { useEffect } from "react";

/**
 * Khoá phóng to trang trên điện thoại. Safari trên iPhone bỏ qua thiết lập viewport nên phải chặn thêm cử chỉ chụm.
 * Bản đồ tự xử lý chụm hai ngón nên vẫn phóng được.
 */
export default function NoZoom() {
  useEffect(() => {
    if (!matchMedia("(pointer: coarse)").matches) {
      return;
    }
    const block = (event: Event) => event.preventDefault();
    document.addEventListener("gesturestart", block);
    return () => document.removeEventListener("gesturestart", block);
  }, []);
  return null;
}
