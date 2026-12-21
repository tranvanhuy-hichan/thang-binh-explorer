"use client";
import { CheckCircle2, CircleCheck } from "lucide-react";
import { useVisitedPlaces } from "@/lib/visited";

export default function CheckinButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const { visited, toggleVisited } = useVisitedPlaces();
  const done = visited.includes(id);

  return (
    <button
      type="button"
      className={`outline tb-checkin-btn${done ? " on" : ""}`}
      aria-pressed={done}
      aria-label={done ? `Bỏ đánh dấu đã ghé ${name}` : `Đánh dấu đã ghé ${name}`}
      onClick={() => toggleVisited(id)}
    >
      {done ? <CheckCircle2 size={15} /> : <CircleCheck size={15} />}
      {done ? "Đã ghé" : "Check-in"}
    </button>
  );
}
