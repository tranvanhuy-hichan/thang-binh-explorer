"use client";
import { useEffect, useState } from "react";

/** Số cột mà lưới đang chia trên màn hình này; 0 khi chưa đo được, 1 nếu không phải lưới. */
export function useColumns(element: HTMLElement | null) {
  const [columns, setColumns] = useState(0);
  useEffect(() => {
    if (!element) return;
    const measure = () => {
      // Trang đang bị ẩn thì không đo được, giữ số cũ.
      if (!element.offsetWidth) return;
      const style = getComputedStyle(element);
      if (style.display !== "grid") {
        setColumns(1);
        return;
      }
      setColumns(style.gridTemplateColumns.split(" ").length);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return columns;
}
