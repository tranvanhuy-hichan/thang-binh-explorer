"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function FloatingCta() {
  const path = usePathname();
  if (["/ban-do", "/dong-gop", "/admin", "/login"].some((p) => path.startsWith(p))) return null;
  return (
    <Link className={"float-cta" + (path === "/" ? " on-home" : "")} href="/dong-gop" aria-label="Góp địa điểm">
      <span className="float-cta-icon"><Sparkles size={17} aria-hidden="true" /></span>
      <span><small>Góp địa điểm</small><b>Cùng khám phá Thăng Bình</b></span>
    </Link>
  );
}
