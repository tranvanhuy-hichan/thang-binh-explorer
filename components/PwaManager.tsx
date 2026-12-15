"use client";
import { useEffect } from "react";

export default function PwaManager() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
      return;
    }

    async function removePreviewCache() {
      const workerURL = new URL("/sw.js", window.location.origin).href;
      const controlsPage = navigator.serviceWorker.controller?.scriptURL === workerURL;
      const registration = await navigator.serviceWorker.getRegistration("/");
      const worker = registration?.active ?? registration?.waiting ?? registration?.installing;
      if (worker?.scriptURL !== workerURL) return;

      const removed = await registration?.unregister();
      if (!removed) return;
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith("thang-binh-v")).map((key) => caches.delete(key)));
      if (controlsPage) window.location.reload();
    }

    removePreviewCache().catch(() => {});
  }, []);

  return null;
}
