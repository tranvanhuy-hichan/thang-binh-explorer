"use client";
import { Children, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { useColumns } from "@/shared/lib/use-columns";

/** Các số trang cần hiện: đầu, cuối và quanh trang hiện tại; 0 là chỗ rút gọn. */
function numbers(page: number, total: number) {
  const out: number[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - page) <= 1) out.push(i);
    else if (out[out.length - 1] !== 0) out.push(0);
  }
  return out;
}

/** Xem trước: chỉ hiện các hàng đầy, không phân trang. wide là số hàng trên máy tính, narrow là trên điện thoại (tối đa 2 cột). */
export type Preview = { wide: number; narrow: number };

function previewCount(total: number, columns: number, preview: Preview) {
  const rows = columns <= 2 ? preview.narrow : preview.wide;
  if (total < columns) return total;
  return Math.min(rows, Math.floor(total / columns)) * columns;
}

/** Chia danh sách thành trang. Nhớ trang đang xem để quay lại đúng chỗ; đổi bộ lọc (resetKey) thì về trang 1. */
export default function Paged({
  children,
  size,
  as: Tag = "div",
  className,
  resetKey = "",
  preview,
}: {
  children: React.ReactNode;
  size: number;
  as?: "div" | "ul" | "ol";
  className?: string;
  resetKey?: string;
  preview?: Preview;
}) {
  const t = useT();
  const items = Children.toArray(children);
  const path = usePathname();
  // Trang được giữ ẩn vẫn vẽ lại khi đường dẫn đổi, nên nhớ đường dẫn lúc mở.
  const [store] = useState("tb-trang:" + path);
  const top = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ page: 1, key: resetKey });
  if (state.key !== resetKey) setState({ page: 1, key: resetKey });
  const [list, setList] = useState<HTMLElement | null>(null);
  const columns = useColumns(list);
  // Mỗi trang là bội số của số cột để hàng cuối không bị hụt.
  let perPage = size;
  if (columns > 0) perPage = Math.ceil(size / columns) * columns;
  if (preview && columns > 0) perPage = previewCount(items.length, columns, preview);
  const total = preview ? 1 : Math.max(1, Math.ceil(items.length / perPage));
  const page = Math.min(state.page, total);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(store) || "null");
      if (saved?.key === resetKey && saved.page > 1) setState(saved);
    } catch {}
    // Chỉ khôi phục một lần khi mở trang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function go(next: number) {
    const value = { page: next, key: resetKey };
    setState(value);
    try {
      sessionStorage.setItem(store, JSON.stringify(value));
    } catch {}
    top.current?.scrollIntoView({ block: "start" });
  }

  const start = (page - 1) * perPage;
  return (
    <>
      <div ref={top} className="pager-top" />
      <Tag className={className} ref={(node: HTMLElement | null) => setList(node)}>
        {items.slice(start, start + perPage)}
      </Tag>
      {total > 1 && (
        <nav className="pager" aria-label={t("Phân trang")}>
          <button type="button" disabled={page === 1} onClick={() => go(page - 1)} aria-label={t("Trang trước")}>
            <ChevronLeft size={16} />
          </button>
          {numbers(page, total).map((n, i) =>
            n ? (
              <button type="button" key={n} aria-current={n === page ? "page" : undefined} onClick={() => go(n)}>
                {n}
              </button>
            ) : (
              <span key={"gap" + i}>…</span>
            ),
          )}
          <button type="button" disabled={page === total} onClick={() => go(page + 1)} aria-label={t("Trang sau")}>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </>
  );
}
