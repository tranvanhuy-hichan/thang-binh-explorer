import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { adminConfigured } from "@/lib/admin-session";
import LoginForm from "./sign-in";
export const dynamic = "force-dynamic";
export default async function Page() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="document narrow">
      <h1>Đăng nhập quản trị</h1>
      <p className="lead">Kiểm duyệt địa điểm và xử lý báo cáo cộng đồng.</p>
      {!adminConfigured() && (
        <p className="error">
          Chưa cấu hình ADMIN_EMAIL, ADMIN_PASSWORD và ADMIN_SESSION_SECRET (tối thiểu 32 ký tự).
        </p>
      )}
      <LoginForm />
    </main>
  );
}
