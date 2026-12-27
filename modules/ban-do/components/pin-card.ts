import L from "leaflet";

/** Cao chừng này (điểm ảnh) thì thẻ không đủ chỗ phía trên ghim, phải lật xuống dưới. */
const CARD_HEIGHT = 110;

export type PinInfo = {
  position: L.LatLng;
  kicker: string;
  title: string;
  area: string;
  color: string;
  /** Ảnh thu nhỏ; không có thì vẽ biểu tượng. */
  image?: string;
  /** SVG do chính mã này dựng, không phải dữ liệu người dùng. */
  iconSvg: string;
};

function line(tag: string, className: string, text: string) {
  const el = document.createElement(tag);
  el.className = className;
  // textContent: tên do người dùng đóng góp, không được chèn thành HTML.
  el.textContent = text;
  return el;
}

/**
 * Thẻ thông tin ngắn hiện khi rê chuột vào ghim, dùng cho cả địa điểm lẫn cơ quan.
 * Màn hình cảm ứng không có rê chuột: chạm ghim đã mở bảng chi tiết rồi.
 */
export function createPinCard(map: L.Map) {
  const canHover = matchMedia("(hover: hover)").matches;
  let card: L.Tooltip | null = null;

  function hide() {
    card?.remove();
    card = null;
  }

  function show(info: PinInfo) {
    if (!canHover) return;
    hide();
    const box = document.createElement("div");
    if (info.image) {
      const image = document.createElement("img");
      image.src = info.image;
      image.alt = "";
      box.append(image);
    } else {
      const badge = document.createElement("i");
      badge.className = "pin-card-icon";
      badge.style.background = info.color;
      badge.innerHTML = info.iconSvg;
      box.append(badge);
    }
    const text = document.createElement("div");
    const kicker = line("small", "pin-card-kind", info.kicker);
    kicker.style.color = info.color;
    text.append(kicker, line("b", "pin-card-name", info.title), line("small", "pin-card-area", info.area));
    box.append(text);

    const isNearTop = map.latLngToContainerPoint(info.position).y < CARD_HEIGHT;
    card = L.tooltip({
      className: "pin-card",
      direction: isNearTop ? "bottom" : "top",
      offset: isNearTop ? [0, 8] : [0, -40],
      opacity: 1,
    });
    card.setLatLng(info.position).setContent(box).addTo(map);
  }

  return { show, hide };
}
