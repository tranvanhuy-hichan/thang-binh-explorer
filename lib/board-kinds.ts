/** Phần dùng chung cho cả máy chủ và trình duyệt: không nhập thư viện chỉ chạy ở máy chủ. */
export type BoardKind = "ride" | "lost" | "flood";
export type BoardSide = "seek" | "offer";
export const boardKinds: Record<BoardKind, string> = {
  ride: "Đi chung xe",
  lost: "Thất lạc",
  flood: "Báo ngập",
};
export const boardSides: Record<"ride" | "lost", Record<BoardSide, string>> = {
  ride: { seek: "Tìm xe", offer: "Còn chỗ" },
  lost: { seek: "Tìm đồ mất", offer: "Nhặt được" },
};
export const BOARD_PAGE_SIZE = 8;
export const BODY_MIN = 10;
export const BODY_MAX = 500;
export const FLOOD_HOURS = 12;
export const KEEP_DAYS = 30;
export const RIDE_AHEAD_DAYS = 120;
export function isBoardKind(value: string): value is BoardKind {
  return Object.hasOwn(boardKinds, value);
}
/** Ngày hôm nay theo giờ Việt Nam, dạng 2026-12-25. */
export function todayInVietnam(addDays = 0): string {
  const at = new Date(Date.now() + addDays * 86_400_000);
  return at.toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
}
