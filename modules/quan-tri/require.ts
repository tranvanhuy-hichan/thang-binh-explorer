import "server-only";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";
import { connected } from "@/shared/db/config";

export async function requireAdmin() {
  if (!connected || !(await isAdmin())) redirect("/login?next=/admin");
}
