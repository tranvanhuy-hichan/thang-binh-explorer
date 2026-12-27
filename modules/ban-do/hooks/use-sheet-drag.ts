"use client";
import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

type Options = {
  explorer: RefObject<HTMLElement | null>;
  results: RefObject<HTMLElement | null>;
  maxSheet: number;
  setSheet: (next: (value: number) => number) => void;
};

const TAP_SLOP = 6;
const SWIPE_MIN = 24;

/** Kéo, chạm hoặc dùng phím mũi tên để đổi chiều cao bảng kết quả trên điện thoại. */
export function useSheetDrag({ explorer, results, maxSheet, setSheet }: Options) {
  const drag = useRef<{ start: number; height: number } | null>(null);
  const swiped = useRef(false);

  const step = (delta: number) => setSheet((value) => Math.max(0, Math.min(maxSheet, value + delta)));

  function clearDrag() {
    drag.current = null;
    explorer.current?.style.removeProperty("--map-drag-height");
    explorer.current?.removeAttribute("data-dragging");
  }

  return {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary || e.button !== 0 || !results.current) return;
      drag.current = { start: e.clientY, height: results.current.offsetHeight };
      swiped.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      if (!drag.current) return;
      const delta = drag.current.start - e.clientY;
      if (Math.abs(delta) < TAP_SLOP && !swiped.current) return;
      swiped.current = true;
      explorer.current?.setAttribute("data-dragging", "");
      explorer.current?.style.setProperty("--map-drag-height", `${drag.current.height + delta}px`);
    },
    onPointerUp(e: PointerEvent<HTMLButtonElement>) {
      if (!drag.current) return;
      const delta = drag.current.start - e.clientY;
      clearDrag();
      if (Math.abs(delta) > SWIPE_MIN) {
        swiped.current = true;
        step(Math.sign(delta));
      }
    },
    onPointerCancel: clearDrag,
    onLostPointerCapture: clearDrag,
    onClick() {
      if (!swiped.current) setSheet((value) => (value + 1) % (maxSheet + 1));
      swiped.current = false;
    },
    onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      step(e.key === "ArrowUp" ? 1 : -1);
    },
  };
}
