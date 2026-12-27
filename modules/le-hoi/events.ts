import { jdFromDate, jdFromLunar } from "@/shared/lib/lunar";
import type { Festival } from "@/shared/types/database";

const JD_EPOCH = 2440588; // 1/1/1970
export const isoFromJd = (jd: number) => new Date((jd - JD_EPOCH) * 864e5).toISOString().slice(0, 10);
export function todayJd(now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" })
    .format(now)
    .split("-")
    .map(Number);
  return jdFromDate(d, m, y);
}

export type Occurrence = { start: string; end: string; daysLeft: number; ongoing: boolean };

/** Lần tổ chức đang diễn ra hoặc sắp tới. Trả về null khi chưa có đủ dữ liệu ngày. */
export function nextOccurrence(
  f: Pick<Festival, "event_calendar" | "event_month" | "event_day" | "event_days" | "event_every" | "event_base_year">,
  now = new Date(),
): Occurrence | null {
  const { event_calendar: cal, event_month: month, event_day: day } = f;
  if (!cal || !month || !day) return null;
  const every = f.event_every || 1;
  if (every > 1 && !f.event_base_year) return null;
  const today = todayJd(now);
  const year = Number(isoFromJd(today).slice(0, 4));
  for (let y = year - 1; y <= year + every + 1; y++) {
    if (every > 1 && (((y - f.event_base_year!) % every) + every) % every !== 0) continue;
    const start = cal === "lunar" ? jdFromLunar(day, month, y) : jdFromDate(day, month, y);
    const end = start + (f.event_days || 1) - 1;
    if (end >= today)
      return {
        start: isoFromJd(start),
        end: isoFromJd(end),
        daysLeft: Math.max(0, start - today),
        ongoing: start <= today,
      };
  }
  return null;
}
