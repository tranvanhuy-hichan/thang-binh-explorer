"use client";
import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import Image from "next/image";
import { photo } from "@/lib/img";
import type { Summary } from "@/lib/guides";
import Paged, { type Preview } from "@/components/Paged";
export default function GuideGrid({ items, preview }: { items: Summary[]; preview?: Preview }) {
  const t = useT();
  
  return (
    <Paged size={9} preview={preview} className="reading-grid" resetKey={items.map((g) => g.slug).join()}>
      {items.map((g) => (
        <Link key={g.slug} href={"/cam-nang/" + g.slug}>
          {g.image && (
            <Image
              unoptimized
              width={600}
              height={360}
              src={photo(g.image, 640)}
              alt={g.name}
            />
          )}
          <div>
            <small>
              {t("{area} · {old} cũ", { area: g.area, old: g.old })}</small>
            <h3>{g.name}</h3>
            <p>{g.intro}</p>
            <strong>{t("Đọc bài →")}</strong>
          </div>
        </Link>
      ))}
    </Paged>
  );
}
