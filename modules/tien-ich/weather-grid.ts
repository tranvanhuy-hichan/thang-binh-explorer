/** Các mốc từ đầu tới cuối, cách đều nhau. */
function range(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
}

/*
 * Lưới dự báo, dùng chung cho máy chủ và trình duyệt: dày quanh Việt Nam và Biển Đông (cách 2 độ),
 * thưa ở vòng ngoài (cách 6 độ) để thu nhỏ được mà không tốn nhiều lượt gọi.
 */
export const GRID = {
  lats: [...range(-14, -2, 6), ...range(4, 26, 2), ...range(32, 50, 6)],
  lngs: [...range(66, 90, 6), ...range(96, 126, 2), ...range(132, 162, 6)],
};
export const GRID_BOUNDS: [[number, number], [number, number]] = [
  [GRID.lats[0], GRID.lngs[0]],
  [GRID.lats[GRID.lats.length - 1], GRID.lngs[GRID.lngs.length - 1]],
];
export const FRAME_HOURS = 3;

/** Mỗi mảng ngoài là một mốc thời gian, mảng trong là giá trị tại từng điểm lưới (theo hàng, từ nam lên bắc). */
export type WeatherGrid = {
  times: string[];
  rain: number[][];
  temperature: number[][];
  speed: number[][];
  direction: number[][];
};

export function gridPoints(): { lat: number; lng: number }[] {
  return GRID.lats.flatMap((lat) => GRID.lngs.map((lng) => ({ lat, lng })));
}

/** Ô của trục chứa giá trị: chỉ số mốc dưới và phần đã đi trong ô; ngoài trục thì null. */
function locate(axis: number[], value: number): { index: number; share: number } | null {
  if (value < axis[0] || value > axis[axis.length - 1]) return null;
  let index = 0;
  while (index < axis.length - 2 && axis[index + 1] < value) index++;
  return { index, share: (value - axis[index]) / (axis[index + 1] - axis[index]) };
}

/** Nội suy song tuyến từ bốn điểm lưới quanh vị trí; ngoài lưới thì trả null. */
export function sample(values: number[], lat: number, lng: number): number | null {
  const row = locate(GRID.lats, lat);
  const col = locate(GRID.lngs, lng);
  if (!row || !col) return null;
  const at = (r: number, c: number) => values[r * GRID.lngs.length + c];
  const south = at(row.index, col.index) * (1 - col.share) + at(row.index, col.index + 1) * col.share;
  const north = at(row.index + 1, col.index) * (1 - col.share) + at(row.index + 1, col.index + 1) * col.share;
  return south * (1 - row.share) + north * row.share;
}

/** Hướng gió của Open-Meteo là hướng gió thổi TỚI TỪ; đổi ra thành phần đông (u) và bắc (v) của hướng thổi đi. */
export function windVector(speed: number, direction: number): { u: number; v: number } {
  const radians = (direction * Math.PI) / 180;
  return { u: -speed * Math.sin(radians), v: -speed * Math.cos(radians) };
}

/** Điểm lưới gần nhất, cho những giá trị không nội suy được như hướng gió. */
export function nearest(values: number[], lat: number, lng: number): number | null {
  const row = locate(GRID.lats, lat);
  const col = locate(GRID.lngs, lng);
  if (!row || !col) return null;
  return values[(row.index + Math.round(row.share)) * GRID.lngs.length + col.index + Math.round(col.share)];
}

const COMPASS = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];

export function compassName(direction: number): string {
  return COMPASS[Math.round(direction / 45) % 8];
}

/** Mốc đang diễn ra: mốc cuối cùng đã bắt đầu. Giờ trong lưới là giờ Việt Nam. */
export function currentFrame(times: string[], now: number): number {
  let current = 0;
  for (let i = 0; i < times.length; i++) {
    if (Date.parse(times[i] + ":00+07:00") <= now) current = i;
  }
  return current;
}
