"use client";
import { useT } from "@/shared/i18n/client";
import { CheckCircle2, CircleCheck } from "lucide-react";
import { useVisitedPlaces } from "@/modules/dia-diem/models/visited";

export default function CheckinButton({ id, name }: { id: string; name: string }) {
  const t = useT();

  const { visited, toggleVisited } = useVisitedPlaces();
  const done = visited.includes(id);

  return (
    <button
      type="button"
      className={`outline tb-checkin-btn${done ? " on" : ""}`}
      aria-pressed={done}
      aria-label={done ? t("Bỏ đánh dấu đã ghé {name}", { name }) : t("Đánh dấu đã ghé {name}", { name })}
      onClick={() => toggleVisited(id)}
    >
      {done ? <CheckCircle2 size={15} /> : <CircleCheck size={15} />}
      {done ? t("Đã ghé") : "Check-in"}
    </button>
  );
}
