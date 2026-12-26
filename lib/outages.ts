import "server-only";
import { publicRows, sql } from "./db";
import { todayInVietnam } from "./board-kinds";
import { groupOutages, type Outage, type OutageRow } from "./outage-format";

/*
 * Địa chỉ dữ liệu mà trang tra cứu công khai cskh.cpc.vn đang dùng. Không phải API cam kết cho bên ngoài:
 * mỗi lượt chỉ trả 10 dòng và chỉ cho 30 lượt trong 10 phút, nên mỗi ngày lấy một lần rồi lưu lại.
 */
const API = "https://cskh-api.cpc.vn/api/remote/outages/area";
const COMPANY = "PP"; // Công ty Điện lực Đà Nẵng
const UNIT = "PC05FF"; // Điện lực Thăng Bình
/** Thử lấy xa nhất trước; lịch dày quá hạn mức thì rút ngắn lại. */
const WINDOWS = [7, 5, 3];
const PAGE_SIZE = 10;
const MAX_PAGES = 26;
const PAGE_GAP_MS = 300;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(days: number, page: number): Promise<{ totalCount: number; items: OutageRow[] }> {
  const params = new URLSearchParams({
    orgCode: COMPANY,
    subOrgCode: UNIT,
    fromDate: todayInVietnam() + " 00:00:00",
    toDate: todayInVietnam(days - 1) + " 23:59:59",
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  const request = () => fetch(API + "?" + params, { headers: { version: "1.0" }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  // Máy chủ điện lực thỉnh thoảng treo một lượt, gọi lại thường được ngay.
  const response = await request().catch(request);
  if (!response.ok) throw new Error("Điện lực trả lỗi " + response.status);
  return response.json();
}

/** Thiếu trang nào thì báo lỗi và giữ bản cũ, không lưu lịch dở dang. */
export async function syncOutages() {
  let days = WINDOWS[0];
  let data = await fetchPage(days, 1);
  for (const shorter of WINDOWS.slice(1)) {
    if (data.totalCount <= MAX_PAGES * PAGE_SIZE) break;
    days = shorter;
    data = await fetchPage(days, 1);
  }
  if (data.totalCount > MAX_PAGES * PAGE_SIZE) throw new Error("Lịch quá dài: " + data.totalCount + " dòng");
  const total = data.totalCount;
  const rows = [...data.items];
  for (let page = 2; rows.length < total && data.items.length; page++) {
    await wait(PAGE_GAP_MS);
    data = await fetchPage(days, page);
    rows.push(...data.items);
  }
  const events = groupOutages(rows);
  await sql(
    "insert into thangbinh.outage_sync(id,events) values(1,$1) on conflict (id) do update set events=excluded.events, fetched_at=now()",
    [JSON.stringify(events)],
  );
  return { days, rows: rows.length, events: events.length };
}

/** Các đợt chưa kết thúc. updatedAt rỗng nghĩa là chưa lấy được lịch lần nào. */
export async function getOutages(): Promise<{ events: Outage[]; updatedAt: string }> {
  const [row] = await publicRows<{ events: Outage[]; fetched_at: string }>("select events,fetched_at from thangbinh.outage_sync where id=1").catch(() => []);
  if (!row) return { events: [], updatedAt: "" };
  // Giờ của điện lực là giờ Việt Nam, không kèm múi giờ, nên so bằng chuỗi cùng dạng.
  const now = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 19);
  return { events: row.events.filter((event) => event.to > now), updatedAt: new Date(row.fetched_at).toISOString() };
}
