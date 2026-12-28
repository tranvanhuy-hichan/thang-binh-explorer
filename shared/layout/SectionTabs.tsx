"use client";
import Link from "next/link";
import { useT } from "@/shared/i18n/client";
import Crumbs from "@/shared/ui/Crumbs";

const GROUPS = {
  plan: [
    ["/le-hoi", "Lễ hội"],
    ["/lich-trinh", "Lịch trình"],
  ],
  community: [
    ["/cong-dong", "Bảng tin"],
    ["/cho-que", "Chợ quê"],
  ],
} as const;

/** Hai trang chung một mục trên thanh điều hướng: một hàng gồm đường dẫn và tab chuyển qua lại, địa chỉ giữ nguyên. */
export default function SectionTabs({ group, current }: { group: keyof typeof GROUPS; current: string }) {
  const t = useT();
  return (
    <div className="sec-bar">
      <Crumbs path={current} />
      <nav className="sec-tabs">
        {GROUPS[group].map(([href, label]) => (
          <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>
            {t(label)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
