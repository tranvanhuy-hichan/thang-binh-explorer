"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useSite } from "@/shared/content/site-context";
import { EMERGENCY } from "@/shared/content/emergency";

export default function Footer() {
  const t = useT();
  const site = useSite();

  const path = usePathname();
  if (["/ban-do", "/thoi-tiet", "/login", "/admin"].some((p) => path.startsWith(p))) return null;
  return (
    <footer className="vt-foot">
      <div className="vt-foot-in">
        <div className="vt-foot-brand">
          <b className="foot-logo">{t("Thăng Bình Quê Tôi")}</b>
          <p>{t(site.texts["footer-about"] ?? "")}</p>
        </div>
        <div>
          <h4>{t("Khám phá")}</h4>
          <Link href="/kham-pha">{t("Tất cả địa điểm")}</Link>
          <Link href="/kham-pha?cat=food">{t("Ăn uống")}</Link>
          <Link href="/kham-pha?cat=tourism">{t("Du lịch")}</Link>
          <Link href="/kham-pha?cat=historical">{t("Di tích")}</Link>
          <Link href="/gioi-thieu">{t("Giới thiệu Thăng Bình")}</Link>
          <Link href="/cam-nang">{t("Cẩm nang")}</Link>
        </div>
        <div>
          <h4>{t("Lên kế hoạch")}</h4>
          <Link href="/ban-do">{t("Bản đồ số")}</Link>
          <Link href="/gan-toi">{t("Gần tôi")}</Link>
          <Link href="/lich-trinh">{t("Lịch trình gợi ý")}</Link>
          <Link href="/le-hoi">{t("Lễ hội")}</Link>
          <Link href="/thoi-tiet">{t("Thời tiết")}</Link>
          <Link href="/tien-ich">{t("Tiện ích")}</Link>
          <Link href="/tien-ich?tab=cup-dien">{t("Lịch cúp điện")}</Link>
          <Link href="/cua-toi">{t("Danh sách của tôi")}</Link>
        </div>
        <div>
          <h4>{t("Cộng đồng")}</h4>
          <Link href="/cong-dong">{t("Chia sẻ của mọi người")}</Link>
          <Link href="/cho-que">{t("Chợ quê")}</Link>
          <Link href="/dong-gop">{t("Đóng góp địa điểm")}</Link>
          <Link href="/tien-ich?tab=danh-ba">{t("Cơ quan 6 xã")}</Link>
        </div>
      </div>
      <div className="vt-foot-sos">
        <span>{t("Số khẩn cấp")}</span>
        {EMERGENCY.map(([phone, label]) => (
          <a key={phone} href={"tel:" + phone}>
            <strong>{phone}</strong>
            {t(label)}
          </a>
        ))}
        <a href="tel:02361022">
          <strong>0236 1022</strong>
          {t("Thủ tục hành chính")}
        </a>
      </div>
      <div className="vt-foot-note vt-foot-credit">
        <div className="vt-foot-owner">
          <span>
            © {new Date().getFullYear()}{" "}
            <a href="https://tranvanhuy.io.vn" target="_blank" rel="noreferrer">
              <strong>{t("Toolora")}</strong>
            </a>
          </span>
          <span>{t("Dự án phi lợi nhuận, phục vụ cộng đồng")}</span>
        </div>
        <Link
          href="/login?next=/admin"
          className="vt-foot-admin"
          aria-label={t("Đăng nhập quản trị")}
          title={t("Đăng nhập quản trị")}
        >
          <ShieldCheck size={18} aria-hidden="true" />
        </Link>
      </div>
    </footer>
  );
}
