"use client";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

/** Lăn chuột bao nhiêu điểm ảnh thì đổi một mức phóng. */
const PIXELS_PER_LEVEL = 220;
/** Mỗi khung hình đi thêm bao nhiêu phần quãng đường còn lại: càng nhỏ càng trôi êm, càng lớn càng bám tay. */
const EASING = 0.22;
/** Ngừng lăn quá lâu này (mili giây) thì coi như đã xong một lần phóng. */
const IDLE_MS = 160;

/** Các hàm nội bộ của Leaflet cho phép đổi mức phóng từng khung hình mà không vẽ lại cả bản đồ. */
type MovingMap = L.Map & {
  _move(center: L.LatLng, zoom: number): void;
  _moveStart(isZoom: boolean, isSilent: boolean): void;
  _moveEnd(isZoom: boolean): void;
  _limitCenter(center: L.LatLng, zoom: number, bounds?: L.LatLngBounds): L.LatLng;
};

/** Phóng liên tục theo con lăn hoặc bàn rê, thay cho kiểu nhảy từng nấc mặc định. */
export default function SmoothWheelZoom() {
  const map = useMap() as MovingMap;

  useEffect(() => {
    const container = map.getContainer();
    let frame = 0;
    let targetZoom = 0;
    let currentZoom = 0;
    let lastWheel = 0;
    let cursor = L.point(0, 0);
    let anchor = L.latLng(0, 0);

    function step() {
      const gap = targetZoom - currentZoom;
      const isSettled = Math.abs(gap) < 0.002;
      currentZoom = isSettled ? targetZoom : currentZoom + gap * EASING;
      // Giữ nguyên điểm đang nằm dưới con trỏ trong lúc phóng.
      const offset = cursor.subtract(map.getSize().divideBy(2));
      const center = map.unproject(map.project(anchor, currentZoom).subtract(offset), currentZoom);
      map._move(
        map._limitCenter(center, currentZoom, map.options.maxBounds as L.LatLngBounds | undefined),
        currentZoom,
      );

      if (isSettled && performance.now() - lastWheel > IDLE_MS) {
        stop();
        return;
      }
      frame = requestAnimationFrame(step);
    }

    function stop() {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      map._moveEnd(true);
    }

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      event.stopPropagation();
      if (!frame) {
        map.stop();
        currentZoom = map.getZoom();
        targetZoom = currentZoom;
      }
      cursor = map.mouseEventToContainerPoint(event);
      anchor = map.containerPointToLatLng(cursor);
      const wanted = targetZoom + L.DomEvent.getWheelDelta(event) / PIXELS_PER_LEVEL;
      targetZoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), wanted));
      lastWheel = performance.now();
      if (!frame) {
        map._moveStart(true, false);
        frame = requestAnimationFrame(step);
      }
    }

    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("pointerdown", stop);
    return () => {
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("pointerdown", stop);
      cancelAnimationFrame(frame);
    };
  }, [map]);

  return null;
}
