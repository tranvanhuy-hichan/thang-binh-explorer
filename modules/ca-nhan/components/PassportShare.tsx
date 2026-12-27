"use client";
import { useState } from "react";
import { ImageDown } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { useSite } from "@/shared/content/site-context";

/** Vẽ ảnh thành tích ngay trên máy người dùng rồi chia sẻ hoặc tải về. */
export default function PassportShare({ done, visited, total }: { done: Set<string>; visited: number; total: number }) {
  const t = useT();
  const { communes } = useSite();
  const [status, setStatus] = useState("");

  async function make() {
    const c = document.createElement("canvas");
    c.width = c.height = 1080;
    const x = c.getContext("2d")!;
    const font = (w: number, s: number) => `${w} ${s}px "Be Vietnam Pro", system-ui, sans-serif`;
    await document.fonts.load(font(800, 60), "Thăng Bình").catch(() => {});
    x.fillStyle = "#0a4a2f";
    x.fillRect(0, 0, 1080, 1080);
    x.textAlign = "center";
    x.fillStyle = "#fff";
    x.font = font(800, 64);
    x.fillText(t("Hộ chiếu Thăng Bình"), 540, 130);
    x.font = font(600, 36);
    x.fillStyle = "#bcd7c8";
    x.fillText(t("{a}/{b} địa điểm · {c}/6 xã", { a: visited, b: total, c: done.size }), 540, 195);
    communes.forEach((commune, i) => {
      const cx = 220 + (i % 3) * 320,
        cy = 420 + Math.floor(i / 3) * 320,
        on = done.has(commune.name);
      x.beginPath();
      x.arc(cx, cy, 130, 0, Math.PI * 2);
      x.lineWidth = 8;
      x.strokeStyle = on ? "#f2b84b" : "rgba(255,255,255,.22)";
      x.setLineDash(on ? [] : [16, 14]);
      x.stroke();
      x.setLineDash([]);
      x.fillStyle = on ? "#f2b84b" : "rgba(255,255,255,.35)";
      x.font = font(800, 64);
      x.fillText(on ? "✓" : "?", cx, cy - 5);
      x.font = font(600, 30);
      x.fillText(commune.name, cx, cy + 55);
    });
    x.fillStyle = "#9fc4b1";
    x.font = font(600, 30);
    x.fillText("Thăng Bình Quê Tôi · " + location.host, 540, 1030);

    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    if (!blob) return setStatus(t("Không tạo được ảnh."));
    const file = new File([blob], "ho-chieu-thang-binh.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setStatus(t("Đã tải ảnh về máy."));
  }

  return (
    <div className="button-row">
      <button type="button" className="outline" onClick={make} disabled={!visited}>
        <ImageDown size={15} aria-hidden="true" /> {t("Tạo ảnh khoe thành tích")}
      </button>
      <small role="status">{status}</small>
    </div>
  );
}
