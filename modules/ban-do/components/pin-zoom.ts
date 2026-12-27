import type L from "leaflet";

/** Nhìn toàn địa bàn thì chưa hiện ghim, phóng gần mới hiện. Điện thoại có màn hẹp nên thấp hơn một chút. */
const PIN_MIN_ZOOM = 13;
const MOBILE_PIN_MIN_ZOOM = 12.5;

export function isPinZoom(map: L.Map): boolean {
  const isMobile = matchMedia("(max-width: 1023px)").matches;
  return map.getZoom() >= (isMobile ? MOBILE_PIN_MIN_ZOOM : PIN_MIN_ZOOM);
}
