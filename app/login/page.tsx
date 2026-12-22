import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { isAdmin } from "@/lib/admin";
import { adminConfigured } from "@/lib/admin-session";
import LoginForm from "./sign-in";
import { getSite } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function Page() {
  const site = await getSite();
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="lg">
      <img className="lg-bg" src={site.banners.login?.image} style={{ objectPosition: site.banners.login?.crop }} alt="" />
      <div className="lg-shade" />
      <section className="lg-card">
        <span className="lg-icon"><ShieldCheck size={26} aria-hidden="true" /></span>
        <p className="lg-kicker">Khu vực quản trị</p>
        <h1>Đăng nhập</h1>
        <p className="lg-lead">Kiểm duyệt địa điểm và xử lý báo cáo cộng đồng.</p>
        {!adminConfigured() && (
          <p className="error">
            Chưa cấu hình ADMIN_EMAIL, ADMIN_PASSWORD và ADMIN_SESSION_SECRET (tối thiểu 32 ký tự).
          </p>
        )}
        <LoginForm />
        <Link className="lg-back" href="/"><ArrowLeft size={15} aria-hidden="true" /> Về trang chủ</Link>
      </section>
    </main>
  );
}
