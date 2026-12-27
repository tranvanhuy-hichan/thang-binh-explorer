import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySession } from "@/modules/quan-tri/auth/session";
import { LANG_COOKIE } from "@/shared/i18n";

export async function middleware(req: NextRequest) {
  // ?lang=en (mã QR, liên kết chia sẻ): áp dụng ngay cho lượt này và nhớ lại, không chuyển hướng.
  const lang = req.nextUrl.searchParams.get("lang");
  if ((lang === "vi" || lang === "en") && !/^\/admin(\/|$)/.test(req.nextUrl.pathname)) {
    req.cookies.set(LANG_COOKIE, lang);
    const res = NextResponse.next({ request: { headers: req.headers } });
    res.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
    return res;
  }
  if (!/^\/admin(\/|$)/.test(req.nextUrl.pathname) || (await verifySession(req.cookies.get(ADMIN_COOKIE)?.value)))
    return NextResponse.next();
  const host = req.headers.get("host") || req.nextUrl.host,
    proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "");
  return NextResponse.redirect(new URL("/login?next=/admin", `${proto}://${host}`));
}
export const config = { matcher: ["/((?!_next/|api/|icons/|images/|splash/|data/|sw.js|favicon.ico).*)"] };
