import Crumbs from "@/components/Crumbs";
import HeroImg from "@/components/HeroImg";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { isAdmin } from "@/lib/admin";
import { adminConfigured } from "@/lib/admin-session";
import LoginForm from "./sign-in";
import { getSite } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function Page() {
  const site = await getSite();
  if (await isAdmin()) redirect("/admin");
  return (
    <>
    <Crumbs path="/login" />
    <main className="lg">
      <HeroImg className="lg-bg" src={site.banners.login?.image} position={site.banners.login?.crop} />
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
      </section>
    </main>
    </>
  );
}
