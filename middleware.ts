import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySession } from "@/lib/admin-session";
export async function middleware(req: NextRequest) {
  if (await verifySession(req.cookies.get(ADMIN_COOKIE)?.value))
    return NextResponse.next();
  const host = req.headers.get("host") || req.nextUrl.host,
    proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "");
  return NextResponse.redirect(new URL("/login?next=/admin", `${proto}://${host}`));
}
export const config = { matcher: ["/admin/:path*"] };
