"use client";
import { useSearchParams } from "next/navigation";
import { useT } from "@/shared/i18n/client";
import Crumbs from "@/shared/ui/Crumbs";

const TABS = [
  { key: "thoi-tiet", label: "Thời tiết" },
  { key: "cup-dien", label: "Cúp điện" },
  { key: "danh-ba", label: "Danh bạ" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** Khóa tab cũ còn nằm trong link đã chia sẻ, mở đúng tab mới chứa nội dung đó. */
const OLD_KEYS: Record<string, TabKey> = {
  "bao-lu": "thoi-tiet",
  "co-quan": "danh-ba",
  "khan-cap": "danh-ba",
  "dich-vu": "danh-ba",
};

/**
 * Cả mục Tiện ích nằm trên một trang: đổi tab chỉ ẩn hiện phần nội dung, không tải lại.
 * Tab đang chọn ghi vào ?tab= để gửi link được.
 * Hàng tab nằm chung với đường dẫn như các trang gộp khác, nên component này dựng cả <main>.
 */
export default function UtilityTabs({ panels }: { panels: Record<TabKey, React.ReactNode> }) {
  const t = useT();
  const wanted = useSearchParams().get("tab") ?? "";
  const current = TABS.find((tab) => tab.key === (OLD_KEYS[wanted] ?? wanted))?.key ?? TABS[0].key;

  function show(key: string) {
    window.history.replaceState(null, "", "?tab=" + key);
  }

  return (
    <>
      <div className="sec-bar">
        <Crumbs path="/tien-ich" />
        <div className="sec-tabs" role="tablist" aria-label={t("Tiện ích")}>
          {TABS.map(({ key, label }) => (
            <button
              type="button"
              key={key}
              role="tab"
              id={"tab-" + key}
              aria-selected={current === key}
              aria-controls={"panel-" + key}
              onClick={() => show(key)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>
      <main className="travel-shell subpage cm ti ut-page">
        <h1 className="ut-title">{t("Tiện ích")}</h1>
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
      </main>
    </>
  );
}
