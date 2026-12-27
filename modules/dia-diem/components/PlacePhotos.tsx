"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { photo } from "@/shared/lib/img";

export type Shot = { src: string; description?: string; by?: string; url?: string };
/** Ảnh bìa và tối đa hai ảnh nhỏ; ảnh còn lại xem trong khung phóng to. */
const GRID_LIMIT = 3;

/**
 * Ảnh bìa đầu trang địa điểm, có đường dẫn và tên đè lên (children).
 * Bấm ảnh nhỏ thì nó đổi chỗ với ảnh bìa; bấm ảnh bìa thì xem toàn màn hình và lật qua lại.
 * Địa điểm chưa có ảnh thì thay bằng một mảng màu theo loại.
 */
export default function PlacePhotos({
  name,
  shots,
  color,
  children,
}: {
  name: string;
  shots: Shot[];
  color: string;
  children: React.ReactNode;
}) {
  const t = useT();
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const isOpen = index !== null;
  // Thứ tự bày ảnh: phần tử đầu là ảnh bìa, các ảnh sau là ô nhỏ.
  const [order, setOrder] = useState(() => shots.map((_, i) => i));

  useEffect(() => {
    if (isOpen) dialog.current?.showModal();
  }, [isOpen]);

  if (shots.length === 0) {
    return (
      <div className="pl-photos">
        <div className="pl-stage is-plain" style={{ background: `color-mix(in srgb, ${color} 45%, #0b1f16)` }}>
          {children}
        </div>
      </div>
    );
  }
  const shown = order.slice(0, GRID_LIMIT).map((i) => shots[i]);
  const hidden = shots.length - shown.length;
  const cover = shown[0];
  const current = index === null ? null : shots[index];

  function move(step: number) {
    setIndex((value) => (value === null ? null : (value + step + shots.length) % shots.length));
  }
  /** Bấm ô ở vị trí position: ảnh bìa và ô còn ảnh bị che (+N) thì mở xem lớn, ô nhỏ thì đổi lên làm bìa. */
  function pick(position: number) {
    const hasMore = hidden > 0 && position === shown.length - 1;
    if (position === 0 || hasMore) {
      setIndex(order[position]);
      return;
    }
    setOrder((value) => {
      const next = [...value];
      [next[0], next[position]] = [next[position], next[0]];
      return next;
    });
  }
  function credit(shot: Shot) {
    if (!shot.by) return null;
    return (
      <>
        {shot.description} ·{" "}
        <a href={shot.url} target="_blank" rel="noreferrer">
          {shot.by}
        </a>
      </>
    );
  }

  return (
    <div className="pl-photos">
      <div className="pl-stage">
        <div className="pl-grid">
          {shown.map((shot, i) => (
            <button key={i} type="button" aria-label={t("Xem ảnh ") + (order[i] + 1)} onClick={() => pick(i)}>
              <img key={shot.src} src={photo(shot.src, i === 0 ? 1600 : 900)} alt={shot.description ?? name} />
              {hidden > 0 && i === shown.length - 1 && <span>+{hidden}</span>}
            </button>
          ))}
        </div>
        {children}
      </div>
      {cover.by && <small className="pl-credit">{credit(cover)}</small>}
      {current && (
        <dialog
          ref={dialog}
          className="pl-view"
          aria-label={name}
          onClose={() => setIndex(null)}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") move(-1);
            if (event.key === "ArrowRight") move(1);
          }}
        >
          <button type="button" className="pl-close" aria-label={t("Đóng")} onClick={() => dialog.current?.close()}>
            <X size={22} />
          </button>
          <img src={photo(current.src, 2000)} alt={current.description ?? name} />
          <div className="pl-bar">
            {shots.length > 1 && (
              <button type="button" aria-label={t("Ảnh trước")} onClick={() => move(-1)}>
                <ChevronLeft size={22} />
              </button>
            )}
            <small>{credit(current)}</small>
            {shots.length > 1 && (
              <button type="button" aria-label={t("Ảnh sau")} onClick={() => move(1)}>
                <ChevronRight size={22} />
              </button>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
}
