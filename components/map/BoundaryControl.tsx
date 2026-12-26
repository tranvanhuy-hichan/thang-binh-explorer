"use client";
import { useT } from "@/lib/i18n/client";
import { Layers, ChevronUp } from "lucide-react";
import { useState } from "react";
import { baseStyles, type BaseKey } from "./base";
export type LayersState = { current: boolean; old: boolean; fill: boolean };
export default function BoundaryControl({
  layers,
  change,
  base,
  setBase,
  roads,
  setRoads,
}: {
  layers: LayersState;
  change: (v: LayersState) => void;
  base: BaseKey;
  setBase: (v: BaseKey) => void;
  roads: boolean;
  setRoads: (v: boolean) => void;
}) {
  const t = useT();
  
  const [open, setOpen] = useState(false);
  return (
    <div className={`boundary panel tb-map-layer-control${open ? " is-open" : ""}`}>
      <button
        className="control-head"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="tb-map-layers"
        aria-label={t("Lớp bản đồ")}
        title={t("Lớp bản đồ")}
      >
        <Layers size={18} /> <span>{t("Lớp bản đồ")}</span>
        <ChevronUp
          size={14}
          className="tb-layer-chevron"
          style={{ transform: open ? "" : "rotate(180deg)" }}
        />
      </button>
      {open && (
        <div className="boundary-body" id="tb-map-layers">
          <p className="base-label">{t("Nền bản đồ")}</p>
          <div className="base-pick" role="radiogroup" aria-label={t("Nền bản đồ")}>
            {baseStyles.map((b) => (
              <button
                key={b.key}
                role="radio"
                aria-checked={base === b.key}
                className={base === b.key ? "on" : ""}
                onClick={() => setBase(b.key)}
              >
                <img src={b.preview} alt="" width={256} height={256} loading="lazy" />
                <span>{t(b.label)}</span>
              </button>
            ))}
          </div>
          <label>
            <span className="road-mark" />
            {t("Giao thông")}
            <input type="checkbox" checked={roads} onChange={(e) => setRoads(e.target.checked)} />
          </label>
          <p className="base-label">{t("Ranh giới")}</p>
          {(["current", "old"] as const).map((k) => (
            <label key={k}>
              <span className={"line " + k} />
              {k === "current" ? t("Xã hiện tại") : t("Xã trước sáp nhập")}
              <input
                type="checkbox"
                checked={layers[k]}
                onChange={(e) => change({ ...layers, [k]: e.target.checked })}
              />
            </label>
          ))}
          <label>
            <span className="swatch" />
            {t("Tô màu xã")}
            <input
              type="checkbox"
              checked={layers.fill}
              onChange={(e) => change({ ...layers, fill: e.target.checked })}
            />
          </label>
          <small>{t("Ranh giới 20 xã/thị trấn trước 07/2025")}</small>
        </div>
      )}
    </div>
  );
}
