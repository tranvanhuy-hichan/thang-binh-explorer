export type OutageRow = { fromDate: string; toDate: string; stationName: string; reason: string; statusStr: string };
export type Outage = { from: string; to: string; areas: string[]; reason: string; isPostponed: boolean };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#039": "'", nbsp: " " };
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#039|nbsp);/g, (_, name: string) => ENTITIES[name])
    .trim();
/** Giờ Việt Nam dạng "2026-12-27T06:00:00" từ mốc giây. */
const localTime = (seconds: string) => new Date((Number(seconds) + 7 * 3600) * 1000).toISOString().slice(0, 19);

/**
 * Đọc bảng lịch một ngày của danang.plus. Chỉ nhận dòng đúng ngày đang hỏi:
 * hỏi ngày chưa có lịch, trang đó có khi trả về cả bảng hôm nay.
 */
export function parseDay(html: string, day: string): OutageRow[] {
  const rows: OutageRow[] = [];
  for (const [row] of html.matchAll(/<tr class="lcd-row[\s\S]*?<\/tr>/g)) {
    const from = row.match(/data-from-ts="(\d+)"/)?.[1];
    const to = row.match(/data-to-ts="(\d+)"/)?.[1];
    const cell = (name: string) => row.match(new RegExp(`<td class="col-${name}">([\\s\\S]*?)</td>`))?.[1] ?? "";
    const station = textOf(cell("tram").split("<span")[0]);
    if (!from || !to || !station) throw new Error("danang.plus đã đổi cách trình bày bảng lịch");
    if (!localTime(from).startsWith(day)) continue;
    rows.push({
      fromDate: localTime(from),
      toDate: localTime(to),
      stationName: station,
      reason: textOf(cell("reason")),
      statusStr: textOf(cell("badge")),
    });
  }
  return rows;
}

/** Lý do gốc kèm cả lệnh thao tác lưới điện; người dân chỉ cần dòng đầu. */
function shortReason(reason: string) {
  const first =
    reason
      .split("\n")
      .map((line) => line.replace(/^[-*+\s]+/, "").trim())
      .find((line) => line && !line.endsWith(":")) ?? "";
  return first.length > 160 ? first.slice(0, 157) + "…" : first;
}

/** "Đông Tác 1", "Đông tác", "Đông Tác 2" là cùng một khu: bỏ số thứ tự trạm rồi gộp. */
function areaNames(stations: string[]) {
  const names = new Map<string, string>();
  for (const station of stations) {
    const name = station.replace(/(?:[\s_-]*(?:T?\d+(?:\/\d*)*|\/))+$/i, "").trim() || station;
    if (!names.has(name.toLocaleLowerCase("vi"))) names.set(name.toLocaleLowerCase("vi"), name);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, "vi"));
}

/** Mỗi trạm biến áp là một dòng; gộp các dòng cùng giờ, cùng lý do thành một đợt cúp. */
export function groupOutages(rows: OutageRow[]): Outage[] {
  const groups = new Map<string, OutageRow[]>();
  for (const row of rows) {
    const key = [row.fromDate, row.toDate, row.reason].join("|");
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.values()]
    .map((group) => ({
      from: group[0].fromDate,
      to: group[0].toDate,
      areas: areaNames(group.map((row) => row.stationName)),
      reason: shortReason(group[0].reason),
      isPostponed: /hoãn|hủy/i.test(group[0].statusStr),
    }))
    .sort((a, b) => a.from.localeCompare(b.from));
}
