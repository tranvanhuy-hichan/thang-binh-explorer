"use client";
import { useSearchParams } from "next/navigation";
import { useT } from "@/shared/i18n/client";
import UtilityBar, { LIST_TABS, type ListTab } from "./UtilityBar";

/** Khóa tab cũ còn nằm trong link đã chia sẻ, mở đúng tab mới chứa nội dung đó. */
const OLD_KEYS: Record<string, ListTab> = {
  "co-quan": "danh-ba",
  "khan-cap": "danh-ba",
  "dich-vu": "danh-ba",
};

/**
 * Đổi tab chỉ ẩn hiện phần nội dung, không tải lại. Tab đang chọn ghi vào ?tab= để gửi link được.
 * Hàng tab nằm chung với đường dẫn nên component này dựng cả <main>.
 */
export default function UtilityTabs({ panels }: { panels: Record<ListTab, React.ReactNode> }) {
  const t = useT();
  const wanted = useSearchParams().get("tab") ?? "";
  const current = LIST_TABS.find((tab) => tab.key === (OLD_KEYS[wanted] ?? wanted))?.key ?? LIST_TABS[0].key;

  function show(key: ListTab) {
    window.history.replaceState(null, "", "?tab=" + key);
  }

  return (
    <>
      <UtilityBar current={current} onShow={show} />
      <main className="travel-shell subpage cm ti ut-page">
        <h1 className="ut-title">{t("Tiện ích")}</h1>
        {LIST_TABS.map(({ key }) => (
          <div key={key} hidden={current !== key} className="ut-panel">
            {panels[key]}
          </div>
        ))}
      </main>
    </>
  );
}
