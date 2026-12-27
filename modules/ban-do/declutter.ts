/* Tính toán để bản đồ đỡ rối. Làm việc trên tọa độ màn hình (điểm ảnh) nên không phụ thuộc Leaflet. */

export type ScreenPoint = { id: string; x: number; y: number };

function isNear(a: ScreenPoint, b: ScreenPoint, gap: number): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < gap;
}

export type LabelSide = "right" | "left";
export type LabeledPoint = ScreenPoint & { labelWidth: number; labelHeight: number };
export type PinSize = { gap: number; radius: number; labelDistance: number };

type Box = { left: number; right: number; top: number; bottom: number };

function isOverlapping(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function pinBox(point: ScreenPoint, radius: number): Box {
  return { left: point.x - radius, right: point.x + radius, top: point.y - radius, bottom: point.y + radius };
}

function labelBox(point: LabeledPoint, side: LabelSide, distance: number): Box {
  const top = point.y - point.labelHeight / 2;
  const left = side === "right" ? point.x + distance : point.x - distance - point.labelWidth;
  return { left, right: left + point.labelWidth, top, bottom: top + point.labelHeight };
}

/** Chọn điểm được vẽ: xét theo thứ tự ưu tiên, điểm quá gần một điểm đã chọn thì bị ẩn. */
function pickSpaced(points: LabeledPoint[], gap: number): LabeledPoint[] {
  const picked: LabeledPoint[] = [];
  for (const point of points) {
    const isCrowded = picked.some((other) => isNear(point, other, gap));
    if (!isCrowded) picked.push(point);
  }
  return picked;
}

/**
 * Xếp ghim và tên như Google Maps. Điểm không có trong kết quả thì ẩn; giá trị là bên đặt tên,
 * null nghĩa là chỉ vẽ ghim vì không còn chỗ cho tên. points phải xếp sẵn theo thứ tự ưu tiên.
 */
export function layoutPins(points: LabeledPoint[], size: PinSize): Map<string, LabelSide | null> {
  const picked = pickSpaced(points, size.gap);
  const taken = picked.map((point) => pinBox(point, size.radius));
  const layout = new Map<string, LabelSide | null>();
  for (const point of picked) {
    const sides: LabelSide[] = ["right", "left"];
    const side = sides.find((candidate) => {
      const box = labelBox(point, candidate, size.labelDistance);
      return !taken.some((other) => isOverlapping(box, other));
    });
    if (side) taken.push(labelBox(point, side, size.labelDistance));
    layout.set(point.id, side ?? null);
  }
  return layout;
}

/**
 * Tính sẵn cách xếp cho từng mức phóng, để lúc phóng chỉ việc tra ra. points dùng tọa độ ở mức 0,
 * zooms xếp tăng dần. Nơi đã hiện ở mức xa được ưu tiên, nên phóng to thêm thì không bị mất.
 */
export function layoutLevels(
  points: LabeledPoint[],
  zooms: number[],
  sizeAt: (zoom: number) => PinSize,
): Map<number, Map<string, LabelSide | null>> {
  const levels = new Map<number, Map<string, LabelSide | null>>();
  let shown = new Set<string>();
  for (const zoom of zooms) {
    const scale = 2 ** zoom;
    const scaled = points.map((point) => ({ ...point, x: point.x * scale, y: point.y * scale }));
    const kept = scaled.filter((point) => shown.has(point.id));
    const rest = scaled.filter((point) => !shown.has(point.id));
    const layout = layoutPins([...kept, ...rest], sizeAt(zoom));
    levels.set(zoom, layout);
    shown = new Set(layout.keys());
  }
  return levels;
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
