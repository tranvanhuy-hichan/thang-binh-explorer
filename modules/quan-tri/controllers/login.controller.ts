"use server";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminConfigured, signSession } from "@/modules/quan-tri/auth/session";
import { clientIp, limited } from "@/shared/lib/rate";
const h = (s: string) => createHash("sha256").update(s).digest();
const eq = (a: string, b: string) => timingSafeEqual(h(a), h(b));
export async function login(f: FormData): Promise<string> {
  if (!adminConfigured()) return "Chưa cấu hình tài khoản quản trị trong .env.local.";
  if (limited("login:" + (await clientIp()), 6, 15 * 60_000)) return "Bạn thử quá nhiều lần. Vui lòng chờ 15 phút.";
  const email = String(f.get("email") || "")
      .trim()
      .toLowerCase(),
    password = String(f.get("password") || "");
  // Luôn so sánh cả hai để thời gian phản hồi không lộ email nào đúng.
  const okEmail = eq(email, process.env.ADMIN_EMAIL!.toLowerCase()),
    okPass = eq(password, process.env.ADMIN_PASSWORD!);
  if (!okEmail || !okPass) return "Email hoặc mật khẩu không đúng.";
  (await cookies()).set(ADMIN_COOKIE, await signSession(), {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.SITE_URL || "").startsWith("https://"),
    path: "/",
    maxAge: 8 * 3600,
  });
  const next = String(f.get("next") || "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}
export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/login");
}
