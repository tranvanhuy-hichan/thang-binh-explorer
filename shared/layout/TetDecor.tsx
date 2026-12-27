"use client";
import { usePathname } from "next/navigation";

/** Trang trí Tết: hoa mai, hoa đào rơi. Muốn gỡ giao diện năm mới thì bỏ thành phần này và app/tet.css. */
const BLOSSOMS = 18;
/** Mục "Khám phá": trang chủ trên máy tính, danh sách địa điểm trên điện thoại. */
const PAGES_WITH_BLOSSOMS = ["/", "/kham-pha"];

export default function TetDecor() {
  const path = usePathname();
  if (!PAGES_WITH_BLOSSOMS.includes(path)) {
    return null;
  }
  return (
    <div className="tet-fall" aria-hidden="true">
      {Array.from({ length: BLOSSOMS }, (_, i) => (
        <i
          key={i}
          className={i % 3 === 0 ? "is-peach" : undefined}
          style={{
            left: `${(i * 57 + 7) % 100}%`,
            scale: String(0.55 + (i % 5) * 0.12),
            animationDuration: `${11 + (i % 6) * 2}s`,
            animationDelay: `-${(i * 13) % 17}s`,
          }}
        />
      ))}
    </div>
  );
}
