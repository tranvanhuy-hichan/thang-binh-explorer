"use client";

import { Bookmark } from "lucide-react";
import { useSavedPlaces } from "./place-grid";

export default function SaveButton({ id, name }: { id: string; name: string }) {
  const { saved, toggle } = useSavedPlaces();
  const isSaved = saved.includes(id);

  return (
    <button
      type="button"
      className={`outline save-btn${isSaved ? " on" : ""}`}
      aria-label={`Lưu ${name}`}
      aria-pressed={isSaved}
      onClick={() => toggle(id)}
    >
      <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      {isSaved ? "Đã lưu" : "Lưu"}
    </button>
  );
}
