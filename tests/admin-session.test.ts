import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signSession, verifySession } from "@/modules/quan-tri/auth/session";

beforeEach(() => {
  vi.stubEnv("ADMIN_EMAIL", "admin@example.com");
  vi.stubEnv("ADMIN_PASSWORD", "mat-khau-test");
  vi.stubEnv("ADMIN_SESSION_SECRET", "s".repeat(32));
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("phiên quản trị", () => {
  it("nhận phiên vừa ký", async () => {
    expect(await verifySession(await signSession())).toBe(true);
  });

  it("từ chối phiên hết hạn", async () => {
    expect(await verifySession(await signSession(-1))).toBe(false);
  });

  it("từ chối phiên bị sửa", async () => {
    const [payload, signature] = (await signSession()).split(".");
    expect(await verifySession(`${payload}x.${signature}`)).toBe(false);
  });

  it("từ chối khi khóa bí mật quá ngắn", async () => {
    const token = await signSession();
    vi.stubEnv("ADMIN_SESSION_SECRET", "ngan");
    expect(await verifySession(token)).toBe(false);
  });
});
