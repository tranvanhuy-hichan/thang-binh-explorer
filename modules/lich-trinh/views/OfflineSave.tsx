"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { useT } from "@/shared/i18n/client";

/** Tải sẵn các trang và ảnh vào bộ nhớ của trình duyệt để mở được khi mất sóng. */
export default function OfflineSave({ paths }: { paths: string[] }) {
  const t = useT();
  const [state, setState] = useState<"" | "busy" | "done" | "error">("");
  async function save() {
    setState("busy");
    try {
      if (!(await navigator.serviceWorker?.getRegistration())) throw new Error("no worker");
      const cache = await caches.open("thang-binh-offline");
      const assets = new Set<string>();
      for (const path of paths) {
        const res = await fetch(path, { credentials: "same-origin" });
        if (!res.ok) throw new Error(path);
        await cache.put(path, res.clone());
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        doc
          .querySelectorAll("img[src],script[src],link[rel=stylesheet][href]")
          .forEach((el) => assets.add(el.getAttribute("src") || el.getAttribute("href")!));
        // Ảnh đầu trang có nhiều cỡ: lưu cỡ trình duyệt này sẽ chọn.
        doc.querySelectorAll("img[srcset]").forEach((el) => {
          const sizes = el
            .getAttribute("srcset")!
            .split(", ")
            .map((x) => x.split(" "))
            .map(([src, w]) => ({ src, w: parseInt(w) }));
          assets.add((sizes.find((x) => x.w >= innerWidth * devicePixelRatio) ?? sizes[sizes.length - 1]).src);
        });
      }
      await Promise.all(
        [...assets].map(async (src) => {
          try {
            const url = new URL(src, location.origin);
            const res = await fetch(url, {
              mode: "cors",
              credentials: url.origin === location.origin ? "same-origin" : "omit",
            });
            if (res.ok) await cache.put(url.href, res);
          } catch {}
        }),
      );
      setState("done");
    } catch {
      setState("error");
    }
  }
  return (
    <>
      <button type="button" className="outline" onClick={save} disabled={state === "busy" || !paths.length}>
        <Download size={15} aria-hidden="true" />
        {state === "busy"
          ? t("Đang tải…")
          : state === "done"
            ? t("Đã lưu để xem khi mất sóng")
            : t("Lưu để xem khi mất sóng")}
      </button>
      {state === "error" && <small role="status">{t("Chưa lưu được. Kiểm tra kết nối rồi thử lại.")}</small>}
    </>
  );
}
