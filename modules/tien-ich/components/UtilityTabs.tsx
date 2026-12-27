"use client";
import { useSearchParams } from "next/navigation";
import { Building2, CloudLightning, CloudSun, ExternalLink, LayoutGrid, Phone, Zap } from "lucide-react";
import { useT } from "@/shared/i18n/client";

const TABS = [
  { key: "tong-quan", label: "Tổng quan", Icon: LayoutGrid },
  { key: "cup-dien", label: "Cúp điện", Icon: Zap },
  { key: "bao-lu", label: "Bão lũ", Icon: CloudLightning },
  { key: "co-quan", label: "Cơ quan", Icon: Building2 },
  { key: "hom-nay", label: "Hôm nay", Icon: CloudSun },
  { key: "khan-cap", label: "Khẩn cấp", Icon: Phone },
  { key: "dich-vu", label: "Dịch vụ", Icon: ExternalLink },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/**
 * Cả mục Tiện ích nằm trên một trang: đổi tab chỉ ẩn hiện phần nội dung, không tải lại.
 * Tab đang chọn ghi vào ?tab= để gửi link được; liên kết "?tab=…" bên trong cũng đổi tab.
 */
export default function UtilityTabs({ panels }: { panels: Record<TabKey, React.ReactNode> }) {
  const t = useT();
  const wanted = useSearchParams().get("tab");
  const current = TABS.find((tab) => tab.key === wanted)?.key ?? TABS[0].key;

  function show(key: string) {
    window.history.replaceState(null, "", "?tab=" + key);
  }

  return (
    <div
      onClick={(e) => {
        const link = (e.target as Element).closest('a[href^="?tab="]');
        if (!link) return;
        e.preventDefault();
        show(link.getAttribute("href")!.slice(5));
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      <div className="ut-tabs" role="tablist" aria-label={t("Tiện ích")}>
        {TABS.map(({ key, label, Icon }) => (
          <button
            type="button"
            key={key}
            role="tab"
            id={"tab-" + key}
            aria-selected={current === key}
            aria-controls={"panel-" + key}
            onClick={() => show(key)}
          >
            <Icon size={20} aria-hidden="true" />
            {t(label)}
          </button>
        ))}
      </div>
      {TABS.map(({ key }) => (
        <div
          key={key}
          role="tabpanel"
          id={"panel-" + key}
          aria-labelledby={"tab-" + key}
          hidden={current !== key}
          className="ut-panel"
        >
          {panels[key]}
        </div>
      ))}
    </div>
  );
}
