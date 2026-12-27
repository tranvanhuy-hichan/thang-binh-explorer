"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bookmark,
  Plus,
  Menu,
  X,
  Search,
  Compass,
  Map as MapIcon,
  Route,
  PartyPopper,
  Info,
  Users,
  LayoutGrid,
  Store,
} from "lucide-react";
import LangSwitch from "./LangSwitch";
const entries = [
  ["/", "Khám phá", Compass],
  ["/ban-do", "Bản đồ số", MapIcon],
  ["/lich-trinh", "Lịch trình", Route],
  ["/le-hoi", "Lễ hội", PartyPopper],
  ["/gioi-thieu", "Giới thiệu", Info],
  ["/cong-dong", "Cộng đồng", Users],
  ["/cho-que", "Chợ quê", Store],
  ["/tien-ich", "Tiện ích", LayoutGrid],
] as const;
export default function Navbar() {
  const t = useT();

  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path.startsWith("/admin") || path === "/login") return null;
  let mastClass = "mast";
  if (path === "/") mastClass = "mast mast-over";
  if (path === "/ban-do") mastClass = "mast mast-map"; // điện thoại ẩn thanh này để bản đồ full màn hình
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
            {entries.map(([href, text, Icon]) => {
              const active =
                href === "/"
                  ? path === "/" || path === "/kham-pha" || path.startsWith("/dia-diem")
                  : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={active ? "current" : ""}
                >
                  <Icon size={16} aria-hidden="true" />
                  {t(text)}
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
