"use client";
import Crumbs from "@/shared/ui/Crumbs";
import { useT } from "@/shared/i18n/client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Bookmark, CheckCircle2, Copy, Navigation, Stamp, Trash2 } from "lucide-react";
import type { Place } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/categories";
import PageHero from "@/shared/ui/PageHero";
import { visitLocation } from "@/shared/lib/geo";
import { routeURL } from "@/shared/lib/near";
import { useSavedPlaces } from "@/modules/dia-diem/hooks/use-saved-places";
import { useVisitedPlaces } from "@/modules/dia-diem/visited";
import PlacePhoto from "@/modules/dia-diem/components/PlacePhoto";
import OfflineSave from "@/modules/lich-trinh/components/OfflineSave";
import PassportShare from "./PassportShare";
import { useSite } from "@/shared/content/site-context";

export default function MyList({ all }: { all: Place[] }) {
  const t = useT();
  const site = useSite();
  const { communes } = site;

  const { saved, toggle, move, clear } = useSavedPlaces();
  const { visited } = useVisitedPlaces();
  const [status, setStatus] = useState("");
  const visitedPlaces = all.filter((p) => visited.includes(p.id));
  const visitedCommunes = new Set(visitedPlaces.map((p) => p.commune_new));
  const pct = all.length ? Math.round((visitedPlaces.length / all.length) * 100) : 0;
  const list = saved.flatMap((id) => all.find((place) => place.id === id) || []);
  const exactStops = list.filter((place) => place.location_precision === "exact");
  const route = routeURL(exactStops);
  const text = () =>
    t("Lịch trình của tôi ở Thăng Bình:\n{v}\n{origin}", {
      v: list.map((p, index) => `${index + 1}. ${p.name} – ${p.address_new}`).join("\n"),
      origin: location.origin,
    });

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setStatus(t("Đã sao chép danh sách."));
    } catch {
      setStatus(t("Trình duyệt chưa cho phép sao chép."));
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: t("Lịch trình của tôi ở Thăng Bình"), text: text() });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(t("Không chia sẻ được danh sách."));
    }
  }

  return (
    <>
      <Crumbs path="/cua-toi" />
      <main className="travel-shell subpage">
        <PageHero
          kicker={t("Của bạn")}
          title={t("Danh sách của tôi")}
          lead={t("Lưu và sắp xếp các nơi bạn muốn ghé. Danh sách được lưu trên trình duyệt này.")}
          image={site.banners["saved"]?.image ?? ""}
          position={site.banners["saved"]?.crop}
        />
        <section className="tb-passport" aria-label={t("Hộ chiếu khám phá Thăng Bình")}>
          <div className="tb-passport-head">
            <div>
              <h2>{t("Hộ chiếu khám phá 6 xã")}</h2>
              <p>
                {t("Đã check-in")}{" "}
                <b>
                  {visitedPlaces.length}/{all.length}
                </b>{" "}
                {t("địa điểm ·")} <b>{visitedCommunes.size}/6</b> {t("xã")}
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
                  {done ? <Stamp size={15} /> : <CheckCircle2 size={14} />}
                  {c.name}
                </Link>
              );
            })}
          </div>
          <PassportShare done={visitedCommunes} visited={visitedPlaces.length} total={all.length} />
        </section>
        {list.length > 0 ? (
          <>
            <div className="my-actions">
              {route && (
                <a className="btn" href={route} target="_blank" rel="noreferrer">
                  <Navigation size={16} /> {t("Mở lộ trình trong Google Maps")}
                </a>
              )}
              <OfflineSave paths={["/cua-toi", ...list.map((p) => `/dia-diem/${p.slug}`)]} />
              <button className="outline" onClick={copy}>
                <Copy size={15} /> {t("Sao chép danh sách")}
              </button>
              <button className="outline" onClick={share}>
                {t("Chia sẻ")}
              </button>
              <button className="text-link my-clear" onClick={() => confirm(t("Xóa toàn bộ danh sách?")) && clear()}>
                {t("Xóa tất cả")}
              </button>
              <small role="status">{status}</small>
            </div>
            {exactStops.length !== list.length && (
              <p className="my-note">
                {t("Lộ trình dùng các điểm đã xác định tọa độ. Với điểm gần đúng, dùng nút Xem khu vực ở từng mục.")}
              </p>
            )}
            {exactStops.length > 10 && (
              <p className="my-note">
                {t("Lộ trình Google Maps gồm 9 điểm đầu và điểm cuối trong số các điểm có tọa độ chính xác.")}
              </p>
            )}
            <ol className="my-list">
              {list.map((place, index) => {
                const position = visitLocation(place);
                return (
                  <li key={place.id}>
                    <span className="my-no">{index + 1}</span>
                    <Link href={`/dia-diem/${place.slug}`} className="my-thumb" aria-label={place.name}>
                      <PlacePhoto place={place} />
                    </Link>
                    <div className="my-info">
                      <small>
                        {t(categories[place.category].label)} · {place.commune_new}
                      </small>
                      <Link href={`/dia-diem/${place.slug}`}>
                        <h2>{place.name}</h2>
                      </Link>
                      <p>{place.address_new}</p>
                      <a href={position.href} className="text-link" target="_blank" rel="noreferrer">
                        {t(position.label)}
                      </a>
                    </div>
                    <div className="my-ctl">
                      <button
                        aria-label={t("Đưa {name} lên", { name: place.name })}
                        disabled={index === 0}
                        onClick={() => move(place.id, -1)}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button
                        aria-label={t("Đưa {name} xuống", { name: place.name })}
                        disabled={index === list.length - 1}
                        onClick={() => move(place.id, 1)}
                      >
                        <ArrowDown size={16} />
                      </button>
                      <button aria-label={t("Bỏ {name}", { name: place.name })} onClick={() => toggle(place.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <div className="empty">
            <Bookmark size={34} />
            <h2>{t("Danh sách còn trống")}</h2>
            <p>{t("Bấm biểu tượng dấu trang trên một địa điểm để thêm vào đây.")}</p>
            <Link className="btn" href="/kham-pha">
              {t("Khám phá địa điểm")}
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
