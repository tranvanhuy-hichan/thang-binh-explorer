import "server-only";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { connected } from "@/lib/config";

export async function requireAdmin() {
  if (!connected || !(await isAdmin())) redirect("/login?next=/admin");
}
