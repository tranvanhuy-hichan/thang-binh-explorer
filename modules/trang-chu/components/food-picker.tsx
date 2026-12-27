"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { useState } from "react";
import { Dices } from "lucide-react";
import type { Place } from "@/shared/types/database";
import PlacePhoto from "@/modules/dia-diem/components/PlacePhoto";
export default function FoodPicker({ foods }: { foods: Place[] }) {
  const t = useT();

  const [pick, setPick] = useState<Place | null>(null);
  if (!foods.length) return null;
  function roll() {
    const pool = foods.length > 1 ? foods.filter((p) => p.id !== pick?.id) : foods;
    setPick(pool[Math.floor(Math.random() * pool.length)]);
  }
  return (
    <div className="picker">
      <button className="outline" onClick={roll}>
        <Dices size={16} />
        {pick ? t("Đổi món khác") : t("Hôm nay ăn gì?")}
      </button>
      {pick && (
        <div className="picker-card" role="status">
          <Link href={"/dia-diem/" + pick.slug} className="picker-img">
            <PlacePhoto place={pick} />
          </Link>
          <div>
            <small>{t("Hôm nay thử")}</small>
            <Link href={"/dia-diem/" + pick.slug}>
              <b>{pick.name}</b>
            </Link>
            <p>{pick.short_description}</p>
            <span>{pick.commune_new}</span>
          </div>
        </div>
      )}
    </div>
  );
}
