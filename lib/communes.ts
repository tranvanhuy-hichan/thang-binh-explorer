import { mediaUrl } from "@/lib/media";
// Sáu xã hiện tại và các xã cũ đã sáp nhập (nguồn: public/data/thang_binh_new.geojson).
import { normalize } from "./geo";

export const communes = [
  {
    name: "Thăng Bình",
    area: "68,91",
    pop: 54415,
    old: "Hà Lam, Bình Nguyên, Bình Phục, Bình Quý",
    tagline: "Trung tâm Hà Lam, chợ quê & ẩm thực xứ Quảng",
    image: mediaUrl("/images/ha-lam.webp"),
    intro:
      "Là trung tâm hành chính và giao thương sầm uất của vùng Thăng Bình, quy tụ chợ Hà Lam, các hàng quán Mì Quảng lâu năm cùng nhiều di tích lịch sử dọc trục Quốc lộ 1A.",
  },
  {
    name: "Thăng An",
    area: "80,98",
    pop: 51988,
    old: "Bình Dương, Bình Giang, Bình Triều, Bình Đào, Bình Minh",
    tagline: "Biển Bình Minh, làng chài & lễ hội Bà Chợ Được",
    image: mediaUrl("/images/thuyen-thung.webp"),
    intro:
      "Vùng ven biển phía đông với bờ cát dài Bình Minh, chợ cá sáng sớm, lễ hội rước cộ Bà Chợ Được đặc sắc và dòng sông Trường Giang uốn lượn.",
  },
  {
    name: "Thăng Trường",
    area: "63,79",
    pop: 24803,
    old: "Bình Hải, Bình Nam, Bình Sa",
    tagline: "Khoai lang Trà Đóa, sông Trường Giang & cửa biển",
    image: mediaUrl("/images/tien-chau.webp"),
    intro:
      "Vùng đất ven biển và hạ lưu sông Trường Giang yên bình, nổi tiếng với đặc sản khoai lang Trà Đóa, các làng chài truyền thống và cảnh quan đồng cát ven sông.",
  },
  {
    name: "Thăng Điền",
    area: "61,59",
    pop: 42280,
    old: "Bình Tú, Bình Trung, Bình An",
    tagline: "Đồng bằng trù phú, di tích & nếp sống làng quê",
    image: mediaUrl("/images/thang-dien.webp"),
    intro:
      "Vùng đồng bằng giữa lòng Thăng Bình với những cánh đồng lúa, đường làng rợp bóng cây, lưu giữ nhiều câu chuyện văn hóa và di tích cách mạng địa phương.",
  },
  {
    name: "Thăng Phú",
    area: "60,5",
    pop: 17266,
    old: "Bình Phú, Bình Quế",
    tagline: "Hồ Thác, vùng bán sơn địa & cảnh quan xanh",
    image: mediaUrl("/images/cho-do-do.webp"),
    intro:
      "Vùng gò đồi bán sơn địa phía tây nam với Hồ Thác trong xanh, rừng keo đồi núi trập trùng và không gian mộc mạc thích hợp cho những chuyến đi dã ngoại.",
  },
  {
    name: "Đồng Dương",
    area: "76,49",
    pop: 24773,
    old: "Bình Định, Bình Lãnh, Bình Trị",
    tagline: "Phật viện Đồng Dương & hồ Đông Tiển",
    image: mediaUrl("/images/temple.webp"),
    intro:
      "Vùng đất di sản phía tây, nơi lưu giữ dấu tích Phật viện Đồng Dương xây dựng năm 875 (di tích quốc gia đặc biệt của vương quốc Chăm Pa) cùng mặt hồ Đông Tiển rộng lớn.",
  },
] as const;

export const communeNames: string[] = communes.map((c) => c.name);

/** Danh sách xã cũ đã sáp nhập vào một xã mới. */
export const oldCommunesOf = (name: string) =>
  (communes.find((c) => c.name === name)?.old.split(", ") ?? []) as string[];

export function findCommune(value: string) {
  const name = normalize(value).replace(/^(?:xa|thi tran) /, "");
  if (name === "binh dinh bac" || name === "binh dinh nam") {
    return communes.find((commune) => commune.name === "Đồng Dương");
  }
  return communes.find((commune) =>
    [commune.name, ...commune.old.split(", ")].some((label) => normalize(label) === name),
  );
}
