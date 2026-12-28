"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Bookmark,
  LayoutGrid,
  Compass,
  Info,
  LocateFixed,
  Map as MapIcon,
  Menu,
  PlusCircle,
  Route,
  Users,
  X,
} from "lucide-react";
import LangSwitch from "./LangSwitch";

const main = [
  {
    href: "/",
    label: "Khám phá",
    Icon: Compass,
    match: (p: string) => p === "/" || p.startsWith("/kham-pha") || p.startsWith("/dia-diem"),
  },
  { href: "/ban-do", label: "Bản đồ số", Icon: MapIcon, match: (p: string) => p.startsWith("/ban-do") },
  {
    href: "/cong-dong",
    label: "Cộng đồng",
    Icon: Users,
    match: (p: string) => p.startsWith("/cong-dong") || p.startsWith("/cho-que"),
  },
  {
    href: "/tien-ich",
    label: "Tiện ích",
    Icon: LayoutGrid,
    match: (p: string) => p.startsWith("/tien-ich") || p === "/thoi-tiet",
  },
] as const;

const more = [
  { href: "/le-hoi", label: "Lễ hội & Lịch trình", Icon: Route, paths: ["/le-hoi", "/lich-trinh"] },
  { href: "/gioi-thieu", label: "Giới thiệu", Icon: Info, paths: ["/gioi-thieu"] },
  { href: "/gan-toi", label: "Gần tôi", Icon: LocateFixed, paths: ["/gan-toi"] },
  { href: "/cam-nang", label: "Cẩm nang", Icon: BookOpen, paths: ["/cam-nang"] },
  { href: "/cua-toi", label: "Danh sách của tôi", Icon: Bookmark, paths: ["/cua-toi"] },
] as const;

const isUnder = (path: string, paths: readonly string[]) => paths.some((prefix) => path.startsWith(prefix));

function Tab({ item, path }: { item: (typeof main)[number]; path: string }) {
  const t = useT();
  const on = item.match(path);
  return (
    <Link href={item.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
      <item.Icon size={21} aria-hidden="true" />
      <span>{t(item.label)}</span>
    </Link>
  );
}

export default function BottomBar() {
  const t = useT();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const hidden = ["/admin", "/login", "/dong-gop"].some((p) => path.startsWith(p));

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("has-bbar", !hidden);
    return () => document.documentElement.classList.remove("has-bbar");
  }, [hidden]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  if (hidden) return null;
  const inMore = more.some((m) => isUnder(path, m.paths));
  return (
    <>
      {open && <button className="bsheet-scrim" aria-label={t("Đóng menu")} onClick={() => setOpen(false)} />}
      {open && (
        <div className="bsheet" id="bottom-more" role="dialog" aria-label={t("Menu")}>
          {/* Trang Bản đồ và Thời tiết trên điện thoại không có thanh trên cùng, nên đổi ngôn ngữ ở đây. */}
          {(path === "/ban-do" || path === "/thoi-tiet") && (
            <div className="bsheet-lang">
              <LangSwitch />
            </div>
          )}
          <Link href="/dong-gop" className="bsheet-cta">
            <PlusCircle size={22} aria-hidden="true" />
            <span>
              <b>{t("Đóng góp địa điểm")}</b>
              <small>{t("Chia sẻ một nơi bạn biết ở Thăng Bình")}</small>
            </span>
          </Link>
          <div className="bsheet-grid">
            {more.map(({ href, label, Icon, paths }) => (
              <Link key={href} href={href} className={isUnder(path, paths) ? "on" : ""}>
                <span>
                  <Icon size={22} aria-hidden="true" />
                </span>
                {t(label)}
              </Link>
            ))}
          </div>
        </div>
      )}
      <nav className="bbar" aria-label={t("Điều hướng nhanh")}>
        {main.map((item) => (
          <Tab key={item.href} item={item} path={path} />
        ))}
        <button
          type="button"
          className={"bmore" + (open || inMore ? " on" : "")}
          aria-expanded={open}
          aria-controls="bottom-more"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          <span>{t("Thêm")}</span>
        </button>
      </nav>
    </>
  );
}
