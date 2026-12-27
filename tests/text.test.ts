import { describe, expect, it } from "vitest";
import { merge } from "@/shared/lib/merge";
import { normalizePhone } from "@/shared/lib/phone";
import { ago } from "@/shared/lib/time";

describe("số điện thoại", () => {
  it("đưa về dạng bắt đầu bằng 0", () => {
    expect(normalizePhone("+84 905.123-456")).toBe("0905123456");
  });

  it("trả chuỗi rỗng khi sai", () => {
    expect(normalizePhone("12345")).toBe("");
    expect(normalizePhone("0905abc456")).toBe("");
  });
});

describe("thời gian đã qua", () => {
  const now = new Date("2026-12-27T12:00:00Z").getTime();

  it.each([
    ["2026-12-27T01:00:00Z", "hôm nay"],
    ["2026-12-26T01:00:00Z", "hôm qua"],
    ["2026-12-24T12:00:00Z", "3 ngày trước"],
    ["2026-12-13T12:00:00Z", "2 tuần trước"],
  ])("%s là %s", (iso, label) => {
    expect(ago(iso, "vi", now)).toBe(label);
  });
});

describe("ghép bản dịch", () => {
  it("chép bản dịch đè lên, ô trống thì giữ tiếng Việt", () => {
    const base = { name: "Chợ", note: "Sáng", tags: [{ label: "Cá" }] };
    const patch = { name: "Market", note: "", tags: [{ label: "Fish" }] };
    expect(merge(base, patch)).toEqual({ name: "Market", note: "Sáng", tags: [{ label: "Fish" }] });
  });
});
