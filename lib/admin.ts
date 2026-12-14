import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySession } from "./admin-session";
export async function isAdmin() {
  return verifySession((await cookies()).get(ADMIN_COOKIE)?.value);
}
