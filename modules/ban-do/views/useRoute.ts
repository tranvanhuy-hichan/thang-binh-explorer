"use client";
import { useEffect, useRef, useState } from "react";
import { getMyPosition } from "@/modules/ban-do/models/my-position";
import { findRoute, type Point, type Route } from "@/modules/ban-do/models/route";

/** Đường đi từ chỗ người xem tới một điểm. Đổi điểm đến thì bỏ đường cũ. */
export function useRoute(to: Point | null) {
  const [route, setRoute] = useState<Route | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const key = to ? `${to.lat},${to.lng}` : "";
  const latest = useRef(key);
  latest.current = key;

  useEffect(() => {
    setRoute(null);
    setError("");
    setLoading(false);
  }, [key]);

  async function show() {
    if (!to) return;
    setError("");
    setLoading(true);
    try {
      // Tìm đường thì dùng được vị trí vừa đo, khỏi bắt người xem chờ đo lại.
      const from = await getMyPosition(60_000);
      const found = await findRoute(from, to).catch(() => {
        throw new Error("Chưa tìm được đường đi. Bạn mở Chỉ đường để xem trên Google Maps.");
      });
      // Người xem đã chọn điểm khác trong lúc chờ thì bỏ kết quả cũ.
      if (latest.current !== key) return;
      setRoute(found);
    } catch (reason) {
      if (latest.current !== key) return;
      setError((reason as Error).message);
    }
    setLoading(false);
  }

  return { route, isLoading, error, show, clear: () => setRoute(null) };
}

export type RouteState = ReturnType<typeof useRoute>;
