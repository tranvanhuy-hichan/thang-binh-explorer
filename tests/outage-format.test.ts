import { describe, expect, it } from "vitest";
import { groupOutages, parseDay } from "@/modules/tien-ich/models/outage-format";

/** 06:00 và 11:00 ngày 27/12/2026 giờ Việt Nam. */
const FROM = Date.parse("2026-12-27T06:00:00+07:00") / 1000;
const TO = Date.parse("2026-12-27T11:00:00+07:00") / 1000;

function tableRow(station: string) {
  return `<tr class="lcd-row" data-from-ts="${FROM}" data-to-ts="${TO}">
    <td class="col-tram">${station}<span>mã trạm</span></td>
    <td class="col-reason">Bảo trì &amp; sửa chữa</td>
    <td class="col-badge">Đã duyệt</td></tr>`;
}

describe("lịch cúp điện", () => {
  it("đọc bảng và gộp các trạm cùng khu thành một đợt", () => {
    const rows = parseDay(tableRow("Đông Tác 1") + tableRow("Đông Tác 2"), "2026-12-27");
    expect(groupOutages(rows)).toEqual([
      {
        from: "2026-12-27T06:00:00",
        to: "2026-12-27T11:00:00",
        areas: ["Đông Tác"],
        reason: "Bảo trì & sửa chữa",
        isPostponed: false,
      },
    ]);
  });

  it("bỏ dòng của ngày khác", () => {
    expect(parseDay(tableRow("Đông Tác"), "2026-12-28")).toEqual([]);
  });

  it("báo lỗi khi trang nguồn đổi cách trình bày", () => {
    expect(() => parseDay('<tr class="lcd-row"></tr>', "2026-12-27")).toThrow();
  });
});
