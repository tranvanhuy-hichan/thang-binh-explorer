"use client";
import { useT } from "@/lib/i18n/client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
type Item = { key: string; title: string; text: string; img: string };
/** Các tấm ảnh bung ra khi rê chuột hoặc chọn, thay cho lưới thẻ tĩnh. */
export default function ExpPanels({ items }: { items: Item[] }) {
  const t = useT();

  const [on, setOn] = useState(0);
  return (
    <div className="exp-panels" data-reveal>
      {items.map((it, i) => (
        <Link
          key={it.key}
          href={"/kham-pha?cat=" + it.key}
          className={"exp-panel" + (i === on ? " on" : "")}
          onMouseEnter={() => setOn(i)}
          onFocus={() => setOn(i)}
          onClick={(e) => {
            // Trên màn hình cảm ứng: chạm lần đầu để mở tấm ảnh, chạm lần hai để vào.
            if (i !== on && matchMedia("(hover: none)").matches) {
              e.preventDefault();
              setOn(i);
            }
          }}
        >
          <img src={it.img} alt="" loading="lazy" />
          <div>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
            <em>
              {t("Khám phá")} <ArrowRight size={15} />
            </em>
          </div>
        </Link>
      ))}
    </div>
  );
}
