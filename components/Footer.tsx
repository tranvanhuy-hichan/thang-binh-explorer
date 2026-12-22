"use client";
import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useSite } from "@/lib/site-context";

export default function Footer() {
  const t = useT();
  const site = useSite();
  
  const path = usePathname();
  if (["/ban-do", "/login", "/admin"].some((p) => path.startsWith(p))) return null;
  return (
    <footer className="vt-foot">
      <div className="vt-foot-in">
        <div className="vt-foot-brand">
          <b className="foot-logo">{t("Thăng Bình Quê Tôi")}</b>
          <p>{t(site.texts["footer-about"] ?? "")}</p>
        </div>
        <div>
          <h4>{t("Khám phá")}</h4>
          <Link href="/gioi-thieu">{t("Giới thiệu Thăng Bình")}</Link>
          <Link href="/kham-pha">{t("Tất cả địa điểm")}</Link>
          <Link href="/kham-pha?cat=food">{t("Ăn uống")}</Link>
          <Link href="/kham-pha?cat=tourism">{t("Du lịch")}</Link>
          <Link href="/kham-pha?cat=historical">{t("Di tích")}</Link>
        </div>
        <div>
          <h4>{t("Lên kế hoạch")}</h4>
          <Link href="/le-hoi">{t("Lễ hội")}</Link>
          <Link href="/lich-trinh">{t("Lịch trình gợi ý")}</Link>
          <Link href="/ban-do">{t("Bản đồ")}</Link>
          <Link href="/co-quan">{t("Cơ quan 6 xã")}</Link>
          <Link href="/gan-toi">{t("Gần tôi")}</Link>
          <Link href="/cua-toi">{t("Danh sách của tôi")}</Link>
        </div>
        <div className="vt-foot-community">
          <h4>{t("Cộng đồng")}</h4>
          <Link href="/cong-dong">{t("Chia sẻ của mọi người")}</Link>
          <Link href="/dong-gop">{t("Đóng góp địa điểm")}</Link>
        </div>
      </div>
      <div className="vt-foot-note vt-foot-credit">
        <div className="vt-foot-owner">
          <span>© {new Date().getFullYear()} <a href="https://tranvanhuy.io.vn" target="_blank" rel="noreferrer"><strong>{t("Toolora")}</strong></a></span>
        </div>
        <Link href="/login?next=/admin" className="vt-foot-admin" aria-label={t("Đăng nhập quản trị")} title={t("Đăng nhập quản trị")}>
          <ShieldCheck size={18} aria-hidden="true" />
        </Link>
      </div>
    </footer>
  );
}
