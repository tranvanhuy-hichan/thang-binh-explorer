"use client";
import { useT } from "@/shared/i18n/client";

import { Bookmark } from "lucide-react";
import { useSavedPlaces } from "@/modules/dia-diem/hooks/use-saved-places";

export default function SaveButton({ id, name }: { id: string; name: string }) {
  const t = useT();

  const { saved, toggle } = useSavedPlaces();
  const isSaved = saved.includes(id);

  return (
    <button
      type="button"
      className={`outline save-btn${isSaved ? " on" : ""}`}
      aria-label={t("Lưu {name}", { name })}
      aria-pressed={isSaved}
      onClick={() => toggle(id)}
    >
      <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      {isSaved ? t("Đã lưu") : t("Lưu")}
    </button>
  );
}
