"use client";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";

export default function SheetHeading({ explorer }: { explorer: ExplorerState }) {
  const t = useT();
  const { savedView, officeMode, resultCount, active, activeOffices, officeTitle, officeArea } = explorer;
  const { resultTitle, hasSelection, sheet, closePlace, toggleList } = explorer;
  return (
    <>
      <div className="results-heading">
        <h2>{savedView ? t("Đã lưu") : officeMode ? t("Cơ quan") : t("Kết quả")}</h2>
        <span>{resultCount}</span>
      </div>
      <div className="tb-map-sheet-heading">
        <div>
          <h2>{active?.name ?? (activeOffices.length ? officeTitle : resultTitle)}</h2>
          <p>
            {active
              ? t("Xã {commune_new}", { commune_new: active.commune_new })
              : activeOffices.length
                ? officeArea
                : resultCount}
          </p>
        </div>
        {hasSelection && (
          <button type="button" className="tb-map-dismiss" aria-label={t("Đóng thông tin")} onClick={closePlace}>
            <X size={18} />
          </button>
        )}
        <button
          type="button"
          className="tb-map-list-toggle"
          onClick={toggleList}
          aria-controls="map-results-list"
          aria-expanded={!hasSelection && sheet > 0}
        >
          {sheet === 0 || hasSelection ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {sheet === 0 || hasSelection ? t("Danh sách") : t("Thu gọn")}
        </button>
      </div>
    </>
  );
}
