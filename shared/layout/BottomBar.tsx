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
  Home,
  Info,
  LocateFixed,
  Map as MapIcon,
  PartyPopper,
  PlusCircle,
  Route,
  Store,
  Users,
  X,
} from "lucide-react";
import LangSwitch from "./LangSwitch";

const main = [
  { href: "/", label: "Trang chủ", Icon: Home, match: (p: string) => p === "/" },
  {
    href: "/kham-pha",
    label: "Khám phá",
    Icon: Compass,
    match: (p: string) => p.startsWith("/kham-pha") || p.startsWith("/dia-diem"),
  },
  { href: "/gioi-thieu", label: "Giới thiệu", Icon: Info, match: (p: string) => p.startsWith("/gioi-thieu") },
  { href: "/ban-do", label: "Bản đồ số", Icon: MapIcon, match: (p: string) => p.startsWith("/ban-do") },
] as const;

const more = [
  { href: "/tien-ich", label: "Tiện ích", Icon: LayoutGrid },
  { href: "/lich-trinh", label: "Lịch trình", Icon: Route },
  { href: "/le-hoi", label: "Lễ hội", Icon: PartyPopper },
  { href: "/gan-toi", label: "Gần tôi", Icon: LocateFixed },
  { href: "/cong-dong", label: "Cộng đồng", Icon: Users },
  { href: "/cho-que", label: "Chợ quê", Icon: Store },
  { href: "/cam-nang", label: "Cẩm nang", Icon: BookOpen },
  { href: "/cua-toi", label: "Danh sách của tôi", Icon: Bookmark },
] as const;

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
  const inMore = more.some((m) => path.startsWith(m.href));
  return (
    <>
      {open && <button className="bsheet-scrim" aria-label={t("Đóng menu")} onClick={() => setOpen(false)} />}
      {open && (
        <div className="bsheet" id="bottom-more" role="dialog" aria-label={t("Menu")}>
          {/* Trang Bản đồ trên điện thoại không có thanh trên cùng, nên đổi ngôn ngữ ở đây. */}
          {path === "/ban-do" && (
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
            {more.map(({ href, label, Icon }) => (
              <Link key={href} href={href} className={path.startsWith(href) ? "on" : ""}>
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
        <Tab item={main[0]} path={path} />
        <Tab item={main[1]} path={path} />
        <button
          type="button"
          className={"bmore" + (open || inMore ? " on" : "")}
          aria-expanded={open}
          aria-controls="bottom-more"
          onClick={() => setOpen(!open)}
        >
          <span className="bmore-dot">{open ? <X aria-hidden="true" /> : <LayoutGrid aria-hidden="true" />}</span>
          <span>{t("Menu")}</span>
        </button>
        <Tab item={main[2]} path={path} />
        <Tab item={main[3]} path={path} />
      </nav>
    </>
  );
}
