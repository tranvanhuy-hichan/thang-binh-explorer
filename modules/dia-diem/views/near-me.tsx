"use client";
import Link from "next/link";
import { useState } from "react";
import { LocateFixed } from "lucide-react";
import type { Place, PlaceCategory } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/models/categories";
import { distanceKm } from "@/shared/lib/near";
import { visitLocation } from "@/shared/lib/geo";
import { useT } from "@/shared/i18n/client";
import PlacePhoto from "./PlacePhoto";
import Paged from "@/shared/ui/Paged";

export default function NearMe({ places }: { places: Place[] }) {
  const t = useT();
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [state, setState] = useState<"" | "busy" | "denied" | "failed">("");
  const [cat, setCat] = useState<PlaceCategory | "">("");

  function locate() {
    if (!navigator.geolocation) return setState("failed");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setMe({ lat: coords.latitude, lng: coords.longitude });
        setState("");
      },
      (e) => setState(e.code === e.PERMISSION_DENIED ? "denied" : "failed"),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  const list = me
    ? places
        .filter((p) => !cat || p.category === cat)
        .map((p) => ({ p, km: distanceKm(me, p) }))
        .sort((a, b) => a.km - b.km)
    : [];

  return (
    <>
      <div className="button-row">
        <button type="button" className="btn" onClick={locate} disabled={state === "busy"}>
          <LocateFixed size={16} aria-hidden="true" />
          {state === "busy" ? t("Đang tìm vị trí…") : me ? t("Cập nhật vị trí") : t("Dùng vị trí của tôi")}
        </button>
      </div>
      {!me && (
        <p className="my-note">
          {t("Vị trí của bạn chỉ được dùng trên máy này để tính khoảng cách, không gửi đi đâu.")}
        </p>
      )}
      {state === "denied" && (
        <p role="alert">{t("Trình duyệt đang chặn vị trí. Hãy cho phép trong cài đặt của trang rồi thử lại.")}</p>
      )}
      {state === "failed" && <p role="alert">{t("Không xác định được vị trí. Vui lòng thử lại.")}</p>}
      {me && (
        <>
          <div className="planner">
            <fieldset>
              <legend>{t("Loại địa điểm")}</legend>
              <button type="button" className="chip" aria-pressed={!cat} onClick={() => setCat("")}>
                {t("Tất cả")}
              </button>
              {(Object.keys(categories) as PlaceCategory[]).map((key) => (
                <button key={key} type="button" className="chip" aria-pressed={cat === key} onClick={() => setCat(key)}>
                  {t(categories[key].label)}
                </button>
              ))}
            </fieldset>
          </div>
          <Paged as="ol" size={12} className="my-list" resetKey={cat}>
            {list.map(({ p, km }, i) => {
              const where = visitLocation(p);
              return (
                <li key={p.id}>
                  <span className="my-no">{i + 1}</span>
                  <Link href={`/dia-diem/${p.slug}`} className="my-thumb" aria-label={p.name}>
                    <PlacePhoto place={p} />
                  </Link>
                  <div className="my-info">
                    <small>
                      {t(categories[p.category].label)} · {p.commune_new}
                    </small>
                    <Link href={`/dia-diem/${p.slug}`}>
                      <h2>{p.name}</h2>
                    </Link>
                    <p>
                      {where.approximate ? t("Khoảng") + " " : ""}
                      {km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`} {t("đường chim bay")}
                    </p>
                    <a href={where.href} className="text-link" target="_blank" rel="noreferrer" data-track={p.id}>
                      {t(where.label)}
                    </a>
                  </div>
                </li>
              );
            })}
          </Paged>
        </>
      )}
    </>
  );
}
