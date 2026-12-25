"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, Building2, Clock, ExternalLink, Flag, Menu, X, Hash, HelpCircle, Image, Images, Landmark, LogOut, Map, MapPin, MessageCircle, PartyPopper, PanelTop, QrCode, Route, Tags, TextQuote, UserRound } from "lucide-react";
import { menu } from "@/lib/admin/menu";
import { logout } from "../login/actions";

export type Counts = { places: number; reports: number; notes: number; board: number };
const ICONS = { place: MapPin, flag: Flag, chat: MessageCircle, party: PartyPopper, book: BookOpen, route: Route, person: UserRound, quiz: HelpCircle, hash: Hash, clock: Clock, landmark: Landmark, map: Map, office: Building2, tags: Tags, banner: PanelTop, text: TextQuote, images: Images, chart: BarChart3, qr: QrCode, image: Image };

export default function Sidebar({ counts }: { counts: Counts }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const current = menu.flatMap(([, items]) => [...items]).find(([slug]) => path.startsWith("/admin/" + slug))?.[1];
  const waiting = counts.places + counts.reports + counts.notes + counts.board;
  return (
    <aside className={"adm-side" + (open ? " open" : "")}>
      <button type="button" className="adm-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        <span>{current ?? "Quản trị"}</span>
        {!open && waiting > 0 && <i>{waiting}</i>}
      </button>
      <Link href="/admin" className="adm-brand"><b>Thăng Bình</b><span>Quản trị</span></Link>
      <nav aria-label="Khu quản trị">
        {menu.map(([title, items]) => (
          <div key={title}>
            <p>{title}</p>
            {items.map(([slug, label, icon, count]) => {
              const href = "/admin/" + slug;
              const Icon = ICONS[icon];
              const n = count ? counts[count] : 0;
              return (
                <Link key={slug} href={href} onClick={() => setOpen(false)} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>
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
        <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" /><span>Xem trang web</span></a>
        <button type="button" onClick={() => void logout()}><LogOut size={16} aria-hidden="true" /><span>Đăng xuất</span></button>
      </div>
    </aside>
  );
}
