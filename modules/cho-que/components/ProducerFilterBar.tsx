"use client";
import Form from "next/form";
import Link from "next/link";
import { Search } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { producerKinds } from "@/modules/cho-que/producer-kinds";
import { marketHref } from "@/modules/cho-que/market-href";

type Props = { q: string; category: string };

/** Lọc bằng địa chỉ trang; không mang theo ?trang= nên đổi lọc là về trang 1. */
export default function ProducerFilterBar({ q, category }: Props) {
  const t = useT();
  const kinds = [["", "Tất cả"], ...Object.entries(producerKinds)];
  return (
    <div className="mk-filter">
      <Form action="/cho-que" scroll={false} className="mk-search" key={q}>
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("Tìm món, tên hộ")}
          aria-label={t("Tìm món, tên hộ")}
        />
        {category && <input type="hidden" name="loai" value={category} />}
      </Form>
      <nav className="mk-kinds" aria-label={t("Loại hàng")}>
        {kinds.map(([key, name]) => (
          <Link key={key} href={marketHref(q, key)} scroll={false} aria-current={category === key ? "true" : undefined}>
            {t(name)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
