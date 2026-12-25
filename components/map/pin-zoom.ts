import type L from "leaflet";

/** Thu nhỏ quá mức này thì ẩn ghim, vì chúng chồng lên nhau không đọc được. Điện thoại có màn hẹp nên thấp hơn một mức. */
const PIN_MIN_ZOOM = 11.5;
const MOBILE_PIN_MIN_ZOOM = 10.5;

export function isPinZoom(map: L.Map): boolean {
  const isMobile = matchMedia("(max-width: 1023px)").matches;
  return map.getZoom() >= (isMobile ? MOBILE_PIN_MIN_ZOOM : PIN_MIN_ZOOM);
}
