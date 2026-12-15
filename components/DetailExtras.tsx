"use client";
import { useState } from "react";
import { Copy } from "lucide-react";
import type { Place } from "@/types/database";
import PlacePhoto, { satelliteURL } from "./PlacePhoto";
import { getPhotoCredit } from "@/lib/photo-credits";
export function Gallery({ p }: { p: Place }) {
  const [index, setIndex] = useState(0);
  const credit = getPhotoCredit(p.images[index]);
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
        <small className="photo-credit">
          Ảnh vệ tinh khu vực này
          {p.location_precision === "area" ? " (vị trí gần đúng)" : ""} · ©
          Mapbox © OpenStreetMap © Maxar
        </small>
      )}
      {p.images.length > 1 && (
        <div className="thumbs">
          {p.images.map((src, i) => (
            <button
              key={i}
              aria-label={"Xem ảnh " + (i + 1)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export function CopyCoords({ value }: { value: string }) {
  const [msg, setMsg] = useState("");
  return (
    <button
      className="inline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setMsg("Đã sao chép");
        } catch {
          setMsg("Hãy chọn tọa độ để sao chép");
        }
      }}
    >
      {value}
      <Copy size={13} />
      <small aria-live="polite">{msg}</small>
    </button>
  );
}
