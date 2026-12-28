"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bookmark, Plus, Menu, X, Search, Compass, Map as MapIcon, Route, Info, Users, LayoutGrid } from "lucide-react";
import LangSwitch from "./LangSwitch";
const entries = [
  { href: "/", label: "Khám phá", Icon: Compass, paths: ["/kham-pha", "/dia-diem", "/cam-nang"] },
  { href: "/ban-do", label: "Bản đồ số", Icon: MapIcon, paths: ["/ban-do", "/gan-toi"] },
  { href: "/le-hoi", label: "Lễ hội & Lịch trình", Icon: Route, paths: ["/le-hoi", "/lich-trinh"] },
  { href: "/cong-dong", label: "Cộng đồng", Icon: Users, paths: ["/cong-dong", "/cho-que"] },
  { href: "/tien-ich", label: "Tiện ích", Icon: LayoutGrid, paths: ["/tien-ich", "/thoi-tiet"] },
  { href: "/gioi-thieu", label: "Giới thiệu", Icon: Info, paths: ["/gioi-thieu"] },
] as const;
export default function Navbar() {
  const t = useT();

  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path.startsWith("/admin") || path === "/login") return null;
  let mastClass = "mast";
  if (path === "/") mastClass = "mast mast-over";
  if (path === "/ban-do") mastClass = "mast mast-map"; // điện thoại ẩn thanh này để bản đồ full màn hình
  if (path === "/thoi-tiet") mastClass = "mast mast-weather"; // như trang bản đồ, nhưng chỉ ẩn ở cỡ điện thoại
  return (
    <>
      <header className={mastClass}>
        <div className="mast-inner">
          <Link onClick={() => setOpen(false)} className="brand" href="/">
            <b>{t("Thăng Bình")}</b>
            <em>{t("Quê Tôi")}</em>
          </Link>
          <nav
            id="main-nav"
            className={open ? "menu-open" : ""}
            onClick={() => setOpen(false)}
            aria-label={t("Điều hướng chính")}
          >
            {entries.map(({ href, label, Icon, paths }) => {
              const active = path === href || paths.some((prefix) => path.startsWith(prefix));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={active ? "current" : ""}
                >
                  <Icon size={16} aria-hidden="true" />
                  {t(label)}
                </Link>
              );
            })}
            {/* Hai nút này chỉ hiện trong menu trên điện thoại; máy tính đã có ở góc phải. */}
            <Link href="/cua-toi" className="only-menu">
              <Bookmark size={16} aria-hidden="true" />
              {t("Danh sách của tôi")}
            </Link>
            <Link href="/dong-gop" className="only-menu">
              <Plus size={16} aria-hidden="true" />
              {t("Ghi lại một nơi")}
            </Link>
          </nav>
          <div
            className="mast-actions"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
          >
            <LangSwitch />
            <Link className="saved-nav search-nav" href="/kham-pha" aria-label={t("Tìm địa điểm")}>
              <Search size={18} />
            </Link>
            <Link className="saved-nav" href="/cua-toi" aria-label={t("Danh sách của tôi")}>
              <Bookmark size={19} />
            </Link>
            <Link className="contribute-nav" href="/dong-gop">
              <Plus size={16} />
              <span>{t("Ghi lại một nơi")}</span>
            </Link>
            <button
              className="mobile-menu"
              aria-label={open ? t("Đóng menu") : t("Mở menu")}
              aria-expanded={open}
              aria-controls="main-nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
