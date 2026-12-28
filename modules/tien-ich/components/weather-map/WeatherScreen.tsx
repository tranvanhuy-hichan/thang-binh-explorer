"use client";
import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { WeatherMap } from "@/modules/ban-do/components/MapWrapper";
import UtilityBar from "@/modules/tien-ich/components/UtilityBar";

type Props = { title: string; summary: React.ReactNode; detail: React.ReactNode };

/** Bản đồ chiếm hết màn hình, mọi thứ khác nổi phía trên nên trang không cuộn. */
export default function WeatherScreen({ title, summary, detail }: Props) {
  const t = useT();
  const [isOpen, setOpen] = useState(false);
  return (
    <main className="wx">
      <h1 className="sr">{title}</h1>
      <WeatherMap />
      <UtilityBar current="thoi-tiet" isOverMap />
      <div className="wx-panel">
        {summary}
        <button type="button" className="wx-more" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
          <span>{t("Chi tiết và tin bão lũ")}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <aside className="wx-drawer ti" hidden={!isOpen} aria-label={t("Chi tiết và tin bão lũ")}>
        <button type="button" className="wx-close" aria-label={t("Đóng")} onClick={() => setOpen(false)}>
          <X size={18} aria-hidden="true" />
        </button>
        {detail}
      </aside>
    </main>
  );
}
