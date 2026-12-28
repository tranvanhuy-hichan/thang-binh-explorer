"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useSite } from "@/shared/content/site-context";
import Assistant from "@/modules/tro-ly/components/Assistant";

export default function FloatingCta() {
  const t = useT();

  const path = usePathname();
  const { hasAssistant } = useSite();
  if (["/ban-do", "/thoi-tiet", "/dong-gop", "/admin", "/login"].some((p) => path.startsWith(p))) return null;
  // Bật AI thì nút trợ lý thay cho nút góp địa điểm (vẫn còn ở thanh trên và trong menu).
  if (hasAssistant) return <Assistant />;
  return (
    <Link className={"float-cta" + (path === "/" ? " on-home" : "")} href="/dong-gop" aria-label={t("Góp địa điểm")}>
      <span className="float-cta-icon">
        <Sparkles size={17} aria-hidden="true" />
      </span>
      <span>
        <small>{t("Góp địa điểm")}</small>
        <b>{t("Cùng khám phá Thăng Bình")}</b>
      </span>
    </Link>
  );
}
