"use client";
import { CloudSun } from "lucide-react";
import { useT } from "@/shared/i18n/client";

const STREAKS = 9;

/** Màn chờ giống bản đồ gió: nền tối, vệt gió bay ngang, để không bị tưởng là trang hỏng. */
export default function WeatherLoading() {
  const t = useT();
  return (
    <div className="wm-loading" role="status">
      {Array.from({ length: STREAKS }, (_, index) => (
        <i key={index} aria-hidden="true" />
      ))}
      <CloudSun size={44} aria-hidden="true" />
      <p>{t("Đang tải thời tiết…")}</p>
      <span aria-hidden="true" />
    </div>
  );
}
