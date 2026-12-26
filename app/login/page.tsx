import HeroImg from "@/components/HeroImg";
import { redirect } from "next/navigation";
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
      <HeroImg className="lg-bg" src={site.banners.login?.image} position={site.banners.login?.crop} />
      <div className="lg-shade" />
      <section className="lg-card">
        <h1>Đăng nhập</h1>
        {!adminConfigured() && (
          <p className="error">
            Chưa cấu hình ADMIN_EMAIL, ADMIN_PASSWORD và ADMIN_SESSION_SECRET (tối thiểu 32 ký tự).
          </p>
        )}
        <LoginForm />
      </section>
    </main>
  );
}
