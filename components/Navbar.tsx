"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bookmark, Plus, Menu, X, Search, Compass, Map as MapIcon, Route, PartyPopper, Info, Users, Building2 } from "lucide-react";
const entries = [
  ["/", "Khám phá", Compass],
  ["/ban-do", "Bản đồ", MapIcon],
  ["/lich-trinh", "Lịch trình", Route],
  ["/le-hoi", "Lễ hội", PartyPopper],
  ["/gioi-thieu", "Giới thiệu", Info],
  ["/cong-dong", "Cộng đồng", Users],
  ["/co-quan", "Cơ quan", Building2],
] as const;
export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className={"mast" + (path === "/" ? " mast-over" : "")}>
        <div className="mast-inner">
          <Link onClick={() => setOpen(false)} className="brand" href="/">
            <b>Thăng Bình</b>
            <em>Quê Tôi</em>
          </Link>
          <nav
            id="main-nav"
            className={open ? "menu-open" : ""}
            onClick={() => setOpen(false)}
            aria-label="Điều hướng chính"
          >
            {entries.map(([href, text, Icon]) => {
              const active =
                href === "/"
                  ? path === "/" ||
                    path === "/kham-pha" ||
                    path.startsWith("/dia-diem")
                  : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={active ? "current" : ""}
                >
                  <Icon size={16} aria-hidden="true" />
                  {text}
                </Link>
              );
            })}
          </nav>
          <div
            className="mast-actions"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
          >
            <Link className="saved-nav search-nav" href="/kham-pha" aria-label="Tìm địa điểm">
              <Search size={18} />
            </Link>
            <Link
              className="saved-nav"
              href="/cua-toi"
              aria-label="Danh sách của tôi"
            >
              <Bookmark size={19} />
            </Link>
            <Link className="contribute-nav" href="/dong-gop">
              <Plus size={16} />
              <span>Ghi lại một nơi</span>
            </Link>
            <button
              className="mobile-menu"
              aria-label={open ? "Đóng menu" : "Mở menu"}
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
