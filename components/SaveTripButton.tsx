"use client";
import { useState } from "react";
import Link from "next/link";
import { BookmarkPlus, Check } from "lucide-react";

export default function SaveTripButton({ ids }: { ids: string[] }) {
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);

  function saveAll() {
    try {
      const parsed = JSON.parse(localStorage.getItem("tb-saved") || "[]");
      const current: string[] = Array.isArray(parsed)
        ? parsed.filter((x): x is string => typeof x === "string")
        : [];
      const added = ids.filter((id) => !current.includes(id));
      const next = [...current, ...added];
      localStorage.setItem("tb-saved", JSON.stringify(next));
      window.dispatchEvent(new Event("storage"));
      setDone(true);
      setMsg(
        added.length
          ? `Đã thêm ${added.length} điểm dừng vào danh sách của bạn.`
          : "Tất cả điểm dừng đã có sẵn trong danh sách của bạn.",
      );
    } catch {
      setMsg("Trình duyệt chưa cho phép lưu danh sách.");
    }
  }

  return (
    <div className="tb-save-trip">
      <button type="button" className="btn" onClick={saveAll}>
        {done ? <Check size={16} /> : <BookmarkPlus size={16} />}
        {done ? "Đã lưu tuyến" : "Lưu cả tuyến vào danh sách"}
      </button>
      {msg && (
        <small role="status">
          {msg} <Link href="/cua-toi" className="text-link">Xem danh sách →</Link>
        </small>
      )}
    </div>
  );
}
