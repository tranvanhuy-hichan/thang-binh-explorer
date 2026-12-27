import { describe, expect, it } from "vitest";
import { discoveryFilters, discoveryHref, officeDirectoryHref } from "@/modules/dia-diem/models/discovery";

const ref = { communes: [] };

describe("bộ lọc khám phá", () => {
  it("bỏ loại và kiểu sắp xếp không hợp lệ", () => {
    const filters = discoveryFilters(new URLSearchParams("cat=la&sort=xyz"), ref);
    expect(filters.cat).toBe("");
    expect(filters.sort).toBe("");
  });

  it("bật chế độ cơ quan, trừ khi đang xem mục đã lưu", () => {
    expect(discoveryFilters(new URLSearchParams("cat=offices"), ref).officeMode).toBe(true);
    expect(discoveryFilters(new URLSearchParams("cat=offices&view=saved"), ref).officeMode).toBe(false);
  });

  it("giữ bộ lọc cũ, đổi cái mới và bỏ cái rỗng", () => {
    const params = new URLSearchParams("q=cho&cat=food&page=3");
    expect(discoveryHref("/kham-pha", params, { cat: "" })).toBe("/kham-pha?q=cho");
  });

  it("chỉ nhận mã dịch vụ có trong danh sách", () => {
    expect(officeDirectoryHref([], "", "", "khong-co")).toBe("/tien-ich?tab=co-quan");
  });
});
