/* Tính toán để bản đồ đỡ rối. Làm việc trên tọa độ màn hình (điểm ảnh) nên không phụ thuộc Leaflet. */

export type ScreenPoint = { id: string; x: number; y: number };

function isNear(a: ScreenPoint, b: ScreenPoint, gap: number): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < gap;
}

/**
 * Chọn những điểm được vẽ ghim đầy đủ: xét theo thứ tự ưu tiên,
 * điểm nào không đè lên ghim đã chọn thì được chọn.
 */
export function pickSpaced(points: ScreenPoint[], gap: number): Set<string> {
  const picked: ScreenPoint[] = [];
  for (const point of points) {
    const isCrowded = picked.some((other) => isNear(point, other, gap));
    if (!isCrowded) picked.push(point);
  }
  return new Set(picked.map((point) => point.id));
}

/** Gộp các điểm đứng sát nhau thành một nhóm, quanh điểm đầu tiên của nhóm. */
export function groupByDistance<T extends ScreenPoint>(points: T[], gap: number): T[][] {
  const groups: T[][] = [];
  for (const point of points) {
    const group = groups.find((members) => isNear(point, members[0], gap));
    if (group) group.push(point);
    else groups.push([point]);
  }
  return groups;
}
