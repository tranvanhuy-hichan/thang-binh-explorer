export type StatKind = "view" | "save" | "checkin" | "want" | "worth" | "tasty" | "directions";

/** Ghi một lượt vào thống kê tổng hợp ẩn danh. Lỗi mạng bị bỏ qua. */
export function track(kind: StatKind, ref: string) {
  try {
    navigator.sendBeacon("/api/stats", JSON.stringify({ kind, ref }));
  } catch {}
}
