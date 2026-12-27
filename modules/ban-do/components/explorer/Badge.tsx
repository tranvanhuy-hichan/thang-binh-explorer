"use client";
import { categories } from "@/modules/dia-diem/categories";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";

export default function Badge({ place }: { place: Place }) {
  const t = useT();
  const c = categories[place.category],
    Icon = c.icon;
  return (
    <span className="badge" style={{ background: c.soft, color: c.color }}>
      <Icon size={12} />
      {t(c.label)}
    </span>
  );
}
