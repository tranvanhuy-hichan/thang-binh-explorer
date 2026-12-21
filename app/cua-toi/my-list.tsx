"use client";
import { mediaUrl } from "@/lib/media";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Bookmark, CheckCircle2, Copy, Navigation, Trash2 } from "lucide-react";
import type { Place } from "@/types/database";
import { categories } from "@/lib/categories";
import { communes } from "@/lib/communes";
import PageHero from "@/components/PageHero";
import { visitLocation } from "@/lib/geo";
import { routeURL } from "@/lib/near";
import { useSavedPlaces } from "@/components/place-grid";
import { useVisitedPlaces } from "@/lib/visited";
import PlacePhoto from "@/components/PlacePhoto";

export default function MyList({ all }: { all: Place[] }) {
  const { saved, toggle, move, clear } = useSavedPlaces();
  const { visited } = useVisitedPlaces();
  const [status, setStatus] = useState("");
  const visitedPlaces = all.filter((p) => visited.includes(p.id));
  const visitedCommunes = new Set(visitedPlaces.map((p) => p.commune_new));
  const pct = all.length ? Math.round((visitedPlaces.length / all.length) * 100) : 0;
  const list = saved.flatMap((id) => all.find((place) => place.id === id) || []);
  const exactStops = list.filter((place) => place.location_precision === "exact");
  const route = routeURL(exactStops);
  const text = () => `Lịch trình của tôi ở Thăng Bình:\n${list.map((p, index) => `${index + 1}. ${p.name} – ${p.address_new}`).join("\n")}\n${location.origin}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setStatus("Đã sao chép danh sách.");
    } catch {
      setStatus("Trình duyệt chưa cho phép sao chép.");
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: "Lịch trình của tôi ở Thăng Bình", text: text() });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Không chia sẻ được danh sách.");
    }
  }

  return (
    <main className="travel-shell subpage">
      <PageHero kicker="Của bạn" title="Danh sách của tôi" lead="Lưu và sắp xếp các nơi bạn muốn ghé. Danh sách được lưu trên trình duyệt này." image={mediaUrl("/images/cua-khe.webp")} position="center 55%" />
      <section className="tb-passport" aria-label="Hộ chiếu khám phá Thăng Bình">
        <div className="tb-passport-head">
          <div>
            <h2>Hộ chiếu khám phá 6 xã</h2>
            <p>
              Đã check-in <b>{visitedPlaces.length}/{all.length}</b> địa điểm ·{" "}
              <b>{visitedCommunes.size}/6</b> xã
            </p>
          </div>
          <span className="tb-passport-pct">{pct}%</span>
        </div>
        <div className="tb-passport-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="tb-passport-badges">
          {communes.map((c) => {
            const done = visitedCommunes.has(c.name);
            return (
              <Link
                key={c.name}
                href={`/kham-pha?xa=${encodeURIComponent(c.name)}`}
                className={`tb-badge-chip${done ? " on" : ""}`}
              >
                <CheckCircle2 size={14} />
                {c.name}
              </Link>
            );
          })}
        </div>
      </section>
      {list.length > 0 ? <>
        <div className="my-actions">
          {route && <a className="btn" href={route} target="_blank" rel="noreferrer"><Navigation size={16} /> Mở lộ trình trong Google Maps</a>}
          <button className="outline" onClick={copy}><Copy size={15} /> Sao chép danh sách</button>
          <button className="outline" onClick={share}>Chia sẻ</button>
          <button className="text-link my-clear" onClick={() => confirm("Xóa toàn bộ danh sách?") && clear()}>Xóa tất cả</button>
          <small role="status">{status}</small>
        </div>
        {exactStops.length !== list.length && <p className="my-note">Lộ trình dùng các điểm đã xác định tọa độ. Với điểm gần đúng, dùng nút Xem khu vực ở từng mục.</p>}
        {exactStops.length > 10 && <p className="my-note">Lộ trình Google Maps gồm 9 điểm đầu và điểm cuối trong số các điểm có tọa độ chính xác.</p>}
        <ol className="my-list">
          {list.map((place, index) => {
            const position = visitLocation(place);
            return <li key={place.id}>
              <span className="my-no">{index + 1}</span>
              <Link href={`/dia-diem/${place.slug}`} className="my-thumb" aria-label={place.name}><PlacePhoto place={place} /></Link>
              <div className="my-info">
                <small>{categories[place.category].label} · {place.commune_new}</small>
                <Link href={`/dia-diem/${place.slug}`}><h2>{place.name}</h2></Link>
                <p>{place.address_new}</p>
                {position.approximate && <p className="tb-location-note">Vị trí gần đúng</p>}
                <a href={position.href} className="text-link" target="_blank" rel="noreferrer">{position.label}</a>
              </div>
              <div className="my-ctl">
                <button aria-label={`Đưa ${place.name} lên`} disabled={index === 0} onClick={() => move(place.id, -1)}><ArrowUp size={16} /></button>
                <button aria-label={`Đưa ${place.name} xuống`} disabled={index === list.length - 1} onClick={() => move(place.id, 1)}><ArrowDown size={16} /></button>
                <button aria-label={`Bỏ ${place.name}`} onClick={() => toggle(place.id)}><Trash2 size={16} /></button>
              </div>
            </li>;
          })}
        </ol>
      </> : <div className="empty">
        <Bookmark size={34} /><h2>Danh sách còn trống</h2>
        <p>Bấm biểu tượng dấu trang trên một địa điểm để thêm vào đây.</p>
        <Link className="btn" href="/kham-pha">Khám phá địa điểm</Link>
      </div>}
    </main>
  );
}
