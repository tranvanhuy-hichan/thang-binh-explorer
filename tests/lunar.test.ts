import { describe, expect, it } from "vitest";
import { jdFromDate, jdFromLunar, lunarFromJd } from "@/shared/lib/lunar";

describe("đổi lịch âm dương", () => {
  it.each([
    [2025, 29, 1],
    [2026, 17, 2],
    [2027, 6, 2],
  ])("Tết %i rơi đúng ngày dương", (year, day, month) => {
    expect(jdFromLunar(1, 1, year)).toBe(jdFromDate(day, month, year));
  });

  it("đổi ngược từ dương sang âm", () => {
    expect(lunarFromJd(jdFromDate(25, 9, 2026), 2026)).toEqual({ day: 15, month: 8, isLeap: false });
  });

  it("nhận ra tháng 6 nhuận năm 2025", () => {
    expect(lunarFromJd(jdFromDate(25, 7, 2025), 2025)).toEqual({ day: 1, month: 6, isLeap: true });
  });
});
