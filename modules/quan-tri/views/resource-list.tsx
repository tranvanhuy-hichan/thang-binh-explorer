"use client";
import Empty from "./empty";
import { useEffect, useState } from "react";
import Link from "next/link";
import { photo } from "@/shared/lib/img";
import { Check, EllipsisVertical, ExternalLink, Pencil, Plus, Search, X } from "lucide-react";
import { normalize } from "@/shared/lib/geo";
import { moderate } from "@/modules/quan-tri/controllers/moderation.controller";
import Paged from "@/shared/ui/Paged";

export type Item = {
  id: string;
  title: string;
  sub: string;
  image?: string;
  status?: string;
  group?: string;
  href?: string;
  missingEn: boolean;
};
/** Loại nội dung có nút duyệt nhanh: [hành động duyệt, hành động từ chối]. */
const QUICK: Record<string, [string, string]> = {
  "dia-diem": ["approve", "reject"],
  "cho-que": ["approve_producer", "reject_producer"],
};
const STATUS: Record<string, string> = { approved: "Đã đăng", pending: "Chờ duyệt / ẩn", rejected: "Từ chối" };

export default function ResourceList({
  slug,
  items,
  filterStatus,
  groupAll,
  canCreate,
}: {
  slug: string;
  items: Item[];
  filterStatus?: boolean;
  groupAll?: string;
  canCreate?: boolean;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [group, setGroup] = useState("");
  const groups = groupAll
    ? [...new Set(items.map((x) => x.group).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "vi"))
    : [];
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const term = normalize(q);
  const rows = items.filter(
    (x) =>
      (!status || x.status === status) &&
      (!group || x.group === group) &&
      (!onlyMissing || x.missingEn) &&
      normalize(x.title + " " + x.sub).includes(term),
  );
  const missing = items.filter((x) => x.missingEn).length;

  // Chạm ra ngoài thì đóng menu ba chấm đang mở.
  useEffect(() => {
    function closeMenus(event: PointerEvent) {
      for (const menu of document.querySelectorAll<HTMLDetailsElement>(".al-more[open]")) {
        if (!menu.contains(event.target as Node)) menu.open = false;
      }
    }
    document.addEventListener("pointerdown", closeMenus);
    return () => document.removeEventListener("pointerdown", closeMenus);
  }, []);

  async function quick(action: string, id: string) {
    setBusy(true);
    try {
      setMessage((await moderate(action, id)) || "Đã lưu thay đổi.");
    } catch {
      setMessage("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="al-filter">
        <label>
          <Search size={16} aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên" aria-label="Tìm" />
        </label>
        {/* Điện thoại: nút thêm đứng cạnh ô tìm cho đỡ tốn một hàng. */}
        {canCreate && (
          <Link className="btn al-add" href={`/admin/${slug}/moi`}>
            <Plus size={16} aria-hidden="true" />
            Thêm
          </Link>
        )}
        {groupAll && (
          <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label={groupAll}>
            <option value="">
              {groupAll} ({items.length})
            </option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g} ({items.filter((x) => x.group === g).length})
              </option>
            ))}
          </select>
        )}
        {filterStatus && (
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Trạng thái">
            <option value="">Mọi trạng thái ({items.length})</option>
            {Object.entries(STATUS).map(([k, name]) => (
              <option key={k} value={k}>
                {name} ({items.filter((x) => x.status === k).length})
              </option>
            ))}
          </select>
        )}
        {missing > 0 && (
          <label className="al-check">
            <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
            Thiếu tiếng Anh ({missing})
          </label>
        )}
      </div>
      {message && <p role="status">{message}</p>}
      {!rows.length && <Empty icon="search" title="Không có mục nào" hint="Thử đổi từ khoá hoặc bộ lọc." />}
      <Paged
        as="ul"
        size={20}
        className={"al" + (items.some((x) => x.image) ? "" : " al-noimg")}
        resetKey={[q, status, group, onlyMissing].join("|")}
      >
        {rows.map((x) => {
          const href = `/admin/${slug}/${encodeURIComponent(x.id)}`;
          return (
            <li key={x.id}>
              {items.some((i) => i.image) && (
                <div className="al-thumb">
                  {x.image ? <img src={photo(x.image, 160)} alt="" loading="lazy" /> : null}
                </div>
              )}
              <Link className="al-main" href={href}>
                <b>{x.title}</b>
                <span>{x.sub}</span>
              </Link>
              <div className="al-badges">
                {x.status && <em className={"al-" + x.status}>{STATUS[x.status]}</em>}
                {x.missingEn && <em>Thiếu tiếng Anh</em>}
              </div>
              <div className="al-actions">
                {QUICK[slug] && x.status === "pending" && (
                  <>
                    <button className="btn al-quick" disabled={busy} onClick={() => void quick(QUICK[slug][0], x.id)}>
                      <Check size={15} />
                      Duyệt
                    </button>
                    <button
                      className="outline al-quick"
                      disabled={busy}
                      onClick={() => void quick(QUICK[slug][1], x.id)}
                    >
                      <X size={15} />
                      Từ chối
                    </button>
                    <details className="al-more">
                      <summary aria-label="Duyệt hoặc từ chối" title="Duyệt hoặc từ chối">
                        <EllipsisVertical size={18} aria-hidden="true" />
                      </summary>
                      <div>
                        <button type="button" disabled={busy} onClick={() => void quick(QUICK[slug][0], x.id)}>
                          <Check size={16} aria-hidden="true" />
                          Duyệt
                        </button>
                        <button type="button" disabled={busy} onClick={() => void quick(QUICK[slug][1], x.id)}>
                          <X size={16} aria-hidden="true" />
                          Từ chối
                        </button>
                      </div>
                    </details>
                  </>
                )}
                {x.href && (
                  <a
                    className="outline"
                    href={x.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Xem trên trang web"
                    title="Xem trên trang web"
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
                <Link className="outline" href={href}>
                  <Pencil size={15} />
                  Sửa
                </Link>
              </div>
            </li>
          );
        })}
      </Paged>
    </>
  );
}
