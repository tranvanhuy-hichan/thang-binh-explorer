export type OutageRow = { fromDate: string; toDate: string; stationName: string; reason: string; statusStr: string; status: string };
export type Outage = { from: string; to: string; areas: string[]; reason: string; isPostponed: boolean };

/** Lý do gốc kèm cả lệnh thao tác lưới điện; người dân chỉ cần dòng đầu. */
function shortReason(reason: string) {
  const first = reason.split("\n").map((line) => line.replace(/^[-*+\s]+/, "").trim()).find(Boolean) ?? "";
  return first.length > 160 ? first.slice(0, 157) + "…" : first;
}

/** "Đông Tác 1", "Đông tác", "Đông Tác 2" là cùng một khu: bỏ số thứ tự trạm rồi gộp. */
function areaNames(stations: string[]) {
  const names = new Map<string, string>();
  for (const station of stations) {
    const name = station.replace(/[\s_-]*(T?\d+)$/i, "").trim() || station;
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
      isPostponed: /hoãn|hủy/i.test(group[0].statusStr + " " + group[0].status),
    }))
    .sort((a, b) => a.from.localeCompare(b.from));
}
