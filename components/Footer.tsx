"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/ban-do") || path.startsWith("/login")) return null;
  return (
    <footer className="vt-foot">
      <div className="vt-foot-in">
        <div className="vt-foot-brand">
          <b className="foot-logo">
            Thăng Bình Quê Tôi
          </b>
          <p>
            Cổng thông tin & cẩm nang quảng bá du lịch, ẩm thực, di sản và đời
            sống 6 xã Thăng Bình, Đà Nẵng.
          </p>
        </div>
        <div>
          <h4>Khám phá</h4>
          <Link href="/gioi-thieu">Giới thiệu Thăng Bình</Link>
          <Link href="/kham-pha">Tất cả địa điểm</Link>
          <Link href="/kham-pha?cat=food">Ăn uống</Link>
          <Link href="/kham-pha?cat=tourism">Du lịch</Link>
          <Link href="/kham-pha?cat=historical">Di tích</Link>
        </div>
        <div>
          <h4>Lên kế hoạch</h4>
          <Link href="/le-hoi">Lễ hội</Link>
          <Link href="/lich-trinh">Lịch trình gợi ý</Link>
          <Link href="/ban-do">Bản đồ</Link>
          <Link href="/co-quan">Cơ quan 6 xã</Link>
          <Link href="/cua-toi">Danh sách của tôi</Link>
        </div>
        <div className="vt-foot-community">
          <h4>Cộng đồng</h4>
          <Link href="/cong-dong">Chia sẻ của mọi người</Link>
          <Link href="/dong-gop">Đóng góp địa điểm</Link>
        </div>
      </div>
      <div className="vt-foot-note vt-foot-credit">
        <div className="vt-foot-owner">
          <span>© {new Date().getFullYear()} <a href="https://tranvanhuy.io.vn" target="_blank" rel="noreferrer"><strong>Toolora</strong></a></span>
        </div>
        <Link href="/login?next=/admin" className="vt-foot-admin" aria-label="Đăng nhập quản trị" title="Đăng nhập quản trị">
          <ShieldCheck size={18} aria-hidden="true" />
        </Link>
      </div>
    </footer>
  );
}
