/** Tên các mục công khai, dùng cho thanh đường dẫn. */
const SECTIONS: Record<string, string> = {
  "kham-pha": "Khám phá",
  "ban-do": "Bản đồ số",
  "le-hoi": "Lễ hội",
  "lich-trinh": "Lịch trình",
  "gioi-thieu": "Giới thiệu",
  "cam-nang": "Cẩm nang",
  "cong-dong": "Cộng đồng",
  "cho-que": "Chợ quê",
  "tien-ich": "Tiện ích",
  "thoi-tiet": "Thời tiết",
  "gan-toi": "Gần tôi",
  "cua-toi": "Danh sách của tôi",
  "dong-gop": "Ghi lại một nơi",
  login: "Đăng nhập",
};
/** label rỗng nghĩa là chưa biết tên (đang tải). */
export type Crumb = { label?: string; href?: string };

export function trail(path: string, label?: string): Crumb[] {
  const [first = "", second] = path.split("/").filter(Boolean);
  const key = first === "dia-diem" ? "kham-pha" : first;
  const section = SECTIONS[key];
  if (!section) return [{ label }];
  return second || label ? [{ label: section, href: "/" + key }, { label }] : [{ label: section }];
}
