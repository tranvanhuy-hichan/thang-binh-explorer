import { describe, expect, it } from "vitest";
import { clean, Invalid } from "@/modules/quan-tri/models/clean";
import type { Field } from "@/modules/quan-tri/models/types";

const check = { allowed: (url: string) => url.startsWith("https://ok/") };

function cleanOne(field: Field, value: unknown) {
  return clean([field], { [field.name]: value }, {}, check).data[field.name];
}

describe("kiểm tra dữ liệu quản trị", () => {
  it("bắt buộc nhập", () => {
    expect(() => cleanOne({ name: "name", label: "Tên", type: "text", required: true }, "  ")).toThrow(Invalid);
  });

  it("chặn ảnh ngoài kho", () => {
    expect(() => cleanOne({ name: "image", label: "Ảnh", type: "image" }, "https://xau/a.jpg")).toThrow(Invalid);
  });

  it("chặn liên kết không phải http", () => {
    expect(() => cleanOne({ name: "url", label: "Nguồn", type: "url" }, "javascript:alert(1)")).toThrow(Invalid);
  });

  it("đổi số và chặn số ngoài khoảng", () => {
    const field: Field = { name: "day", label: "Ngày", type: "number", min: 1, max: 31 };
    expect(cleanOne(field, "15")).toBe(15);
    expect(() => cleanOne(field, "40")).toThrow(Invalid);
  });

  it("chặn tọa độ ngoài khu vực", () => {
    const field: Field = { name: "location", label: "Vị trí", type: "location", bounded: true };
    expect(() => clean([field], { lat: "21", lng: "105" }, {}, check)).toThrow(Invalid);
  });
});
