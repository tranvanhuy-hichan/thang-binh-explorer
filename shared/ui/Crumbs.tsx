"use client";
import { Fragment } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { nav } from "@/shared/lib/nav";
import { trail, type Crumb } from "@/shared/content/sections";

/** Thanh đường dẫn mỏng nằm sát dưới đầu trang, kèm nút quay lại. Đứng ngay trước <main>. */
export default function Crumbs({
  path = "",
  label,
  items = trail(path, label),
  home = { label: "Trang chủ", href: "/" },
}: {
  path?: string;
  label?: string;
  items?: Crumb[];
  home?: Crumb | null;
}) {
  const t = useT();
  const all = home ? [home, ...items] : items;
  const parent = [...all].reverse().find((x) => x.href)?.href ?? "/";
  return (
    <nav className="crumbs" aria-label={t("Đường dẫn trang")}>
      <Link
        className="crumbs-back"
        href={parent}
        aria-label={t("Quay lại")}
        title={t("Quay lại")}
        onClick={(e) => {
          // Đã đi từ trang khác trong web tới thì lùi thật, để giữ chỗ đang xem; mở thẳng trang này thì về mục cha.
          if (nav.depth < 1 || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          history.back();
        }}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </Link>
      <ol>
        {all.map((x, i) => (
          <Fragment key={i}>
            {x.label === undefined ? (
              <li>
                <span className="sk-box" />
              </li>
            ) : (
              <li>
                {x.href ? <Link href={x.href}>{t(x.label)}</Link> : <span aria-current="page">{t(x.label)}</span>}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
