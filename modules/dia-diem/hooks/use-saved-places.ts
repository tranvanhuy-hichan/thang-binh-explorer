"use client";
import { useEffect, useState } from "react";
import { track } from "@/shared/lib/track";

const STORAGE_KEY = "tb-saved";

/** Đọc danh sách đã lưu trên máy. Trả null khi trình duyệt chặn hoặc dữ liệu hỏng. */
function readSaved(): string[] | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(value)) return null;
    return value.filter((id): id is string => typeof id === "string");
  } catch {
    return null;
  }
}

/** Địa điểm người xem đã lưu, giữ trên máy của họ và đồng bộ giữa các thẻ trình duyệt. */
export function useSavedPlaces() {
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    function refresh() {
      const stored = readSaved();
      if (stored) setSaved(stored);
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function write(next: string[]) {
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function toggle(id: string) {
    const current = readSaved() ?? saved;
    const isSaved = current.includes(id);
    if (!isSaved) track("save", id);
    write(isSaved ? current.filter((item) => item !== id) : [...current, id]);
  }

  /** Đổi chỗ một địa điểm với mục đứng trước (-1) hoặc sau (1). */
  function move(id: string, direction: -1 | 1) {
    const from = saved.indexOf(id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= saved.length) return;
    const next = [...saved];
    [next[from], next[to]] = [next[to], next[from]];
    write(next);
  }

  return { saved, toggle, move, clear: () => write([]) };
}
