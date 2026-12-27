"use client";
import { useT } from "@/shared/i18n/client";
import { Sparkles, Heart, Utensils } from "lucide-react";
import { usePlaceReactions, type ReactionKey } from "@/modules/dia-diem/models/visited";

const items: { key: ReactionKey; label: string; Icon: typeof Heart }[] = [
  { key: "want", label: "Muốn đi", Icon: Heart },
  { key: "worth", label: "Đáng ghé", Icon: Sparkles },
  { key: "tasty", label: "Đặc sắc", Icon: Utensils },
];

export default function PlaceReaction({ placeId }: { placeId: string }) {
  const t = useT();

  const { picked, toggleReaction } = usePlaceReactions(placeId);

  return (
    <div className="tb-reactions" role="group" aria-label={t("Cảm nhận nhanh")}>
      <span>{t("Cảm nhận nhanh:")}</span>
      {items.map(({ key, label, Icon }) => {
        const active = picked.includes(key);
        return (
          <button
            key={key}
            type="button"
            className={`tb-react-chip${active ? " on" : ""}`}
            aria-pressed={active}
            onClick={() => toggleReaction(key)}
          >
            <Icon size={14} fill={active ? "currentColor" : "none"} />
            {t(label)}
          </button>
        );
      })}
    </div>
  );
}
