"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Navigation, Wand2, X } from "lucide-react";
import type { Place, PlaceCategory } from "@/shared/types/database";
import { categories } from "@/modules/dia-diem/models/categories";
import { planTrip, type PlanInput } from "@/modules/lich-trinh/models/planner";
import { routeURL } from "@/shared/lib/near";
import { useT } from "@/shared/i18n/client";
import { TripMap } from "@/modules/ban-do/views/MapWrapper";
import SaveTripButton from "./SaveTripButton";
import ShareLink from "@/shared/ui/share-link";
import PlacePhoto from "@/modules/dia-diem/views/PlacePhoto";
import { useSite } from "@/shared/content/site-context";

export default function Planner({ places, initial }: { places: Place[]; initial: string[] }) {
  const t = useT();
  const { communes } = useSite();
  const [input, setInput] = useState<PlanInput>({ length: "half", interests: [], commune: "" });
  const [slugs, setSlugs] = useState(initial);
  const [empty, setEmpty] = useState(false);
  const stops = slugs.flatMap((s) => places.find((p) => p.slug === s) ?? []).slice(0, 12);

  // Địa chỉ trang chứa sẵn các điểm dừng để gửi cho người khác.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (slugs.length) url.searchParams.set("diem", slugs.join(","));
    else url.searchParams.delete("diem");
    window.history.replaceState(null, "", url);
  }, [slugs]);

  function make() {
    const plan = planTrip(places, input);
    setSlugs(plan.map((p) => p.slug));
    setEmpty(!plan.length);
  }
  const toggle = (key: PlaceCategory) =>
    setInput((v) => ({
      ...v,
      interests: v.interests.includes(key) ? v.interests.filter((k) => k !== key) : [...v.interests, key],
    }));
  function move(i: number, d: number) {
    const next = stops.map((p) => p.slug);
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setSlugs(next);
  }

  return (
    <>
      <section className="form-panel planner">
        <fieldset>
          <legend>{t("Bạn có bao lâu?")}</legend>
          {(["half", "day"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className="chip"
              aria-pressed={input.length === v}
              onClick={() => setInput({ ...input, length: v })}
            >
              {v === "half" ? t("Nửa ngày") : t("Một ngày")}
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t("Bạn thích gì? (bỏ trống để chọn tất cả)")}</legend>
          {(Object.keys(categories) as PlaceCategory[]).map((key) => (
            <button
              key={key}
              type="button"
              className="chip"
              aria-pressed={input.interests.includes(key)}
              onClick={() => toggle(key)}
            >
              {t(categories[key].label)}
            </button>
          ))}
        </fieldset>
        <label>
          {t("Bắt đầu từ xã")}
          <select value={input.commune} onChange={(e) => setInput({ ...input, commune: e.target.value })}>
            <option value="">{t("Bất kỳ")}</option>
            {communes.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn" onClick={make}>
          <Wand2 size={16} aria-hidden="true" /> {t("Gợi ý lịch trình")}
        </button>
        {empty && <p role="status">{t("Chưa có địa điểm phù hợp. Thử chọn thêm sở thích.")}</p>}
      </section>

      {stops.length > 0 && (
        <>
          <div className="trip-map">
            <TripMap stops={stops} />
          </div>
          <div className="button-row">
            <a className="btn" href={routeURL(stops)} target="_blank" rel="noreferrer">
              <Navigation size={16} aria-hidden="true" /> {t("Mở lộ trình trong Google Maps")}
            </a>
            <SaveTripButton ids={stops.map((p) => p.id)} />
            <ShareLink title={t("Lịch trình của tôi ở Thăng Bình")} />
          </div>
          <ol className="my-list">
            {stops.map((p, i) => (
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
                  <p>{p.short_description}</p>
                </div>
                <div className="my-ctl">
                  <button
                    aria-label={t("Đưa {name} lên", { name: p.name })}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    aria-label={t("Đưa {name} xuống", { name: p.name })}
                    disabled={i === stops.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    aria-label={t("Bỏ {name}", { name: p.name })}
                    onClick={() => setSlugs(stops.filter((x) => x.id !== p.id).map((x) => x.slug))}
                  >
                    <X size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
