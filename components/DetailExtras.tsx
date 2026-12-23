"use client";
import { useT } from "@/lib/i18n/client";
import { useState } from "react";
import { photo } from "@/lib/img";
import { Copy } from "lucide-react";
import type { Place } from "@/types/database";
import PlacePhoto, { satelliteURL } from "./PlacePhoto";
import { useSite } from "@/lib/site-context";
export function Gallery({ p }: { p: Place }) {
  const t = useT();
  const { images } = useSite();
  
  const [index, setIndex] = useState(0);
  const credit = images[p.images[index]];
  return (
    <>
      <div className="hero-photo">
        <PlacePhoto place={p} src={p.images[index]} size={[900, 560]} />
      </div>
      {credit && (
        <small className="photo-credit">
          {credit.description} ·{" "}
          <a href={credit.url} target="_blank" rel="noreferrer">
            {credit.by}
          </a>
        </small>
      )}
      {p.images.length === 0 && satelliteURL(p) && (
        <small className="photo-credit">{t("Ảnh vệ tinh khu vực này · © Mapbox © OpenStreetMap © Maxar")}</small>
      )}
      {p.images.length > 1 && (
        <div className="thumbs">
          {p.images.map((src, i) => (
            <button
              key={i}
              aria-label={t("Xem ảnh ") + (i + 1)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={photo(src, 240)} alt="" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export function CopyCoords({ value }: { value: string }) {
  const t = useT();
  const { images } = useSite();
  
  const [msg, setMsg] = useState("");
  return (
    <button
      className="inline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setMsg(t("Đã sao chép"));
        } catch {
          setMsg(t("Hãy chọn tọa độ để sao chép"));
        }
      }}
    >
      {value}
      <Copy size={13} />
      <small aria-live="polite">{msg}</small>
    </button>
  );
}
