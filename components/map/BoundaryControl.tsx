"use client";
import { Layers, ChevronUp } from "lucide-react";
import { useState } from "react";
import { availableBases, type BaseKey } from "./base";
export type LayersState = { current: boolean; old: boolean };
export default function BoundaryControl({
  layers,
  change,
  base,
  setBase,
}: {
  layers: LayersState;
  change: (v: LayersState) => void;
  base: BaseKey;
  setBase: (v: BaseKey) => void;
}) {
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 1024px)").matches);
  return (
    <div className={`boundary panel tb-map-layer-control${open ? " is-open" : ""}`}>
      <button
        className="control-head"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="tb-map-layers"
        aria-label="Lớp bản đồ"
      >
        <Layers size={18} /> <span>Lớp bản đồ</span>
        <ChevronUp
          size={14}
          className="tb-layer-chevron"
          style={{ transform: open ? "" : "rotate(180deg)" }}
        />
      </button>
      {open && (
        <div className="boundary-body" id="tb-map-layers">
          <p className="base-label">Nền bản đồ</p>
          <div className="base-pick" role="radiogroup" aria-label="Nền bản đồ">
            {availableBases().map((b) => (
              <button
                key={b.key}
                role="radio"
                aria-checked={base === b.key}
                className={base === b.key ? "on" : ""}
                onClick={() => setBase(b.key)}
              >
                {b.label}
              </button>
            ))}
          </div>
          <p className="base-label">Ranh giới</p>
          {(["current", "old"] as const).map((k) => (
            <label key={k}>
              <span className={"line " + k} />
              {k === "current" ? "Xã hiện tại" : "Xã trước sáp nhập"}
              <input
                type="checkbox"
                checked={layers[k]}
                onChange={(e) => change({ ...layers, [k]: e.target.checked })}
              />
            </label>
          ))}
          <small>Ranh giới 20 xã/thị trấn trước 07/2025</small>
        </div>
      )}
    </div>
  );
}
