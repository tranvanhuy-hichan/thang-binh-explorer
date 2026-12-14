"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bookmark, Plus, Menu, X } from "lucide-react";
import Logo from "./Logo";
const entries = [
  ["/", "Khám phá"],
  ["/gioi-thieu", "Giới thiệu"],
  ["/le-hoi", "Lễ hội"],
  ["/lich-trinh", "Lịch trình"],
  ["/cong-dong", "Cộng đồng"],
  ["/ban-do", "Bản đồ"],
  ["/co-quan", "Cơ quan"],
] as const;
export default function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      {!path.startsWith("/ban-do") && (
        <div className="vt-strip">
          <div>
            <span>Cẩm nang địa phương · Thăng Bình, Đà Nẵng</span>
            <Link href="/dong-gop">Ghi lại một nơi →</Link>
          </div>
        </div>
      )}
      <header className="mast">
        <div className="mast-inner">
          <Link onClick={() => setOpen(false)} className="brand" href="/">
            <Logo size={40} />
            <b>Thăng Bình</b>
            <em>Explorer</em>
          </Link>
          <nav
            id="main-nav"
            className={open ? "menu-open" : ""}
            onClick={() => setOpen(false)}
            aria-label="Điều hướng chính"
          >
            {entries.map(([href, text]) => {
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
