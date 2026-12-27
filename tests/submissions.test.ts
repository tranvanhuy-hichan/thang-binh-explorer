import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkProducer } from "@/modules/cho-que/service";
import { checkNote, checkPost, expiryOf } from "@/modules/cong-dong/service";
import { checkPlace, checkReport } from "@/modules/dia-diem/service";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "demo");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function makeForm(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return form;
}

const communes = ["Thăng Bình"];

describe("đăng ký hộ chợ quê", () => {
  const valid = {
    name: "Cô Ba",
    products: "Nước mắm",
    category: "",
    commune: "Thăng Bình",
    phone: "0905 123 456",
    consent: "yes",
  };

  it("chặn hồ sơ thiếu tên hoặc có đường dẫn", () => {
    expect(checkProducer(makeForm({ ...valid, name: "" }), communes)).toEqual({ error: "Nhập tên hộ." });
    expect(checkProducer(makeForm({ ...valid, products: "xem www.xau.vn" }), communes)).toEqual({
      error: "Tin không được chứa đường dẫn.",
    });
  });
});

describe("đăng bảng tin", () => {
  const flood = { kind: "flood", body: "Đường ngập tới đầu gối", commune: "Thăng Bình", lat: "15.7", lng: "108.3" };

  it("tin báo ngập hiện ngay, không cần số điện thoại", () => {
    const checked = checkPost(makeForm(flood), communes);
    expect(checked).toHaveProperty("post.status", "approved");
    expect(checked).toHaveProperty("post.side", null);
  });

  it("tin báo ngập phải có vị trí", () => {
    expect(checkPost(makeForm({ ...flood, lat: "" }), communes)).toEqual({ error: "Chọn vị trí ngập trên bản đồ." });
  });

  it("tin tìm đồ phải có số điện thoại", () => {
    const lost = { kind: "lost", body: "Rơi ví ở chợ Hà Lam", commune: "Thăng Bình", side: "seek" };
    expect(checkPost(makeForm(lost), communes)).toEqual({ error: "Nhập số điện thoại để bà con liên hệ." });
  });

  it("tin đi xe hết hạn cuối ngày đi", () => {
    expect(expiryOf("ride", "2026-12-30").toISOString()).toBe("2026-12-30T16:59:59.000Z");
  });

  it("chia sẻ quá ngắn thì không nhận", () => {
    expect(checkNote(makeForm({ author: "An", body: "Hay", place_id: "x" }))).toHaveProperty("error");
  });
});

describe("đóng góp và báo cáo địa điểm", () => {
  it("chặn biểu mẫu trống", () => {
    expect(checkPlace(makeForm({}), [])).toHaveProperty("error");
  });

  it("chỉ nhận lý do báo cáo có trong danh sách", () => {
    expect(checkReport(makeForm({ report_type: "khac", details: "abc" }))).toHaveProperty("error");
    expect(checkReport(makeForm({ report_type: "closed", details: "Đã đóng" }))).toHaveProperty("report");
  });
});
