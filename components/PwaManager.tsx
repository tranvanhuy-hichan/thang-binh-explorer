"use client";
import { useEffect } from "react";

/**
 * Đăng ký Service Worker cho PWA và chặn thao tác zoom ngoài ý muốn trên thiết bị di động
 * (vẫn giữ nguyên thao tác phóng to/thu nhỏ bên trong bản đồ Leaflet).
 */
export default function PwaManager() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
    }

    const insideMap = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest(".leaflet-container"));

    const blockGesture = (e: Event) => {
      if (!insideMap(e.target)) {
        e.preventDefault();
      }
    };

    const blockPinchTouch = (e: TouchEvent) => {
      if (e.touches.length > 1 && !insideMap(e.target)) {
        e.preventDefault();
      }
    };

    let lastTouchEnd = 0;
    const blockDoubleTap = (e: TouchEvent) => {
      if (insideMap(e.target)) return;
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };

    document.addEventListener("gesturestart", blockGesture, { passive: false });
    document.addEventListener("gesturechange", blockGesture, { passive: false });
    document.addEventListener("gestureend", blockGesture, { passive: false });
    document.addEventListener("touchmove", blockPinchTouch, { passive: false });
    document.addEventListener("touchend", blockDoubleTap, { passive: false });

    return () => {
      document.removeEventListener("gesturestart", blockGesture);
      document.removeEventListener("gesturechange", blockGesture);
      document.removeEventListener("gestureend", blockGesture);
      document.removeEventListener("touchmove", blockPinchTouch);
      document.removeEventListener("touchend", blockDoubleTap);
    };
  }, []);

  return null;
}
