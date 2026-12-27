import "server-only";
import { publicRows, sql } from "@/shared/db/db";
import { todayInVietnam } from "@/modules/cong-dong/models/board-kinds";
import { groupOutages, parseDay, type Outage, type OutageRow } from "./outage-format";

/*
 * Lịch của Điện lực Thăng Bình lấy qua danang.plus (trang đăng lại lịch của Điện lực miền Trung):
 * điện lực chặn máy chủ nước ngoài nên Vercel không gọi thẳng được.
 */
const SOURCE = "https://danang.plus/lich-cup-dien/thang-binh/";
const DAYS_AHEAD = 7;
/** Quá mốc này coi như lịch đã cũ, không được nói là "không cúp điện". */
const FRESH_MS = 30 * 3_600_000;

async function fetchDay(day: string): Promise<OutageRow[]> {
  const [year, month, date] = day.split("-");
  const response = await fetch(`${SOURCE}?ngay=${date}-${month}-${year}&fragment=1`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("danang.plus trả lỗi " + response.status);
  return parseDay(await response.text(), day);
}

/** Lỗi ở bất kỳ ngày nào thì giữ bản cũ, không lưu lịch dở dang. */
export async function syncOutages() {
  const rows: OutageRow[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) rows.push(...(await fetchDay(todayInVietnam(i))));
  // Cả tuần không có dòng nào thì nhiều khả năng trang nguồn đã đổi cách trình bày.
  if (!rows.length) throw new Error("Không đọc được dòng nào từ danang.plus");
  const events = groupOutages(rows);
  await sql(
    "insert into thangbinh.outage_sync(id,events) values(1,$1) on conflict (id) do update set events=excluded.events, fetched_at=now()",
    [JSON.stringify(events)],
  );
  return { rows: rows.length, events: events.length };
}

/** Các đợt chưa kết thúc. isFresh sai nghĩa là chưa lấy được hoặc lịch đã cũ. */
export async function getOutages(): Promise<{ events: Outage[]; updatedAt: string; isFresh: boolean }> {
  const [row] = await publicRows<{ events: Outage[]; fetched_at: string }>(
    "select events,fetched_at from thangbinh.outage_sync where id=1",
  ).catch(() => []);
  if (!row) return { events: [], updatedAt: "", isFresh: false };
  // Giờ cúp điện là giờ Việt Nam, không kèm múi giờ, nên so bằng chuỗi cùng dạng.
  const now = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 19);
  const updated = new Date(row.fetched_at);
  return {
    events: row.events.filter((event) => event.to > now),
    updatedAt: updated.toISOString(),
    isFresh: Date.now() - updated.getTime() < FRESH_MS,
  };
}
