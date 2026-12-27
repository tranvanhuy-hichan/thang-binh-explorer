"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  BarChart3,
  BookOpen,
  Building2,
  Clock,
  ExternalLink,
  Flag,
  Menu,
  X,
  Hash,
  HelpCircle,
  Image,
  Images,
  Landmark,
  LogOut,
  Map,
  MapPin,
  MessageCircle,
  PartyPopper,
  PanelTop,
  QrCode,
  Route,
  Tags,
  TextQuote,
  UserRound,
  Store,
} from "lucide-react";
import { menu, settings } from "@/modules/quan-tri/menu";
import { logout } from "@/modules/quan-tri/login-actions";

export type Counts = {
  places: number;
  reports: number;
  notes: number;
  board: number;
  suggestions: number;
  producers: number;
};
const ICONS = {
  place: MapPin,
  flag: Flag,
  chat: MessageCircle,
  party: PartyPopper,
  book: BookOpen,
  route: Route,
  person: UserRound,
  quiz: HelpCircle,
  hash: Hash,
  clock: Clock,
  landmark: Landmark,
  map: Map,
  office: Building2,
  tags: Tags,
  banner: PanelTop,
  text: TextQuote,
  images: Images,
  chart: BarChart3,
  qr: QrCode,
  image: Image,
  settings: Settings,
  pin: MapPin,
  shop: Store,
};

export default function Sidebar({ counts }: { counts: Counts }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const isAt = (slug: string) => path === "/admin/" + slug || path.startsWith("/admin/" + slug + "/");
  const setting = settings.flatMap(([, items]) => [...items]).find(([slug]) => isAt(slug));
  const current = setting?.[1] ?? menu.flatMap(([, items]) => [...items]).find(([slug]) => isAt(slug))?.[1];
  const waiting = counts.places + counts.reports + counts.notes + counts.board + counts.suggestions + counts.producers;
  return (
    <>
      {open && <button type="button" className="adm-scrim" aria-label="Đóng menu" onClick={() => setOpen(false)} />}
      <aside className={"adm-side" + (open ? " open" : "")}>
        <button type="button" className="adm-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span>{current ?? "Quản trị"}</span>
          {!open && waiting > 0 && <i>{waiting}</i>}
        </button>
        {setting && (
          <Link href="/admin/cai-dat" className="adm-back" aria-label="Về Cài đặt hệ thống">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
        )}
        <Link href="/admin" className="adm-brand">
          <b>Thăng Bình</b>
          <span>Quản trị</span>
        </Link>
        <nav aria-label="Khu quản trị">
          {menu.map(([title, items]) => (
            <div key={title}>
              <p>{title}</p>
              {items.map(([slug, label, icon, count]) => {
                const href = "/admin/" + slug;
                const Icon = ICONS[icon];
                const n = count ? counts[count] : 0;
                return (
                  <Link
                    key={slug}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={isAt(slug) || (slug === "cai-dat" && setting) ? "page" : undefined}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{label}</span>
                    {n > 0 && <i>{n}</i>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={16} aria-hidden="true" />
            <span>Xem trang web</span>
          </a>
          <button type="button" onClick={() => void logout()}>
            <LogOut size={16} aria-hidden="true" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>
    </>
  );
}
