"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import type { Office } from "@/modules/cam-nang/queries";
import { useExplorer } from "@/modules/ban-do/hooks/use-explorer";
import { useSheetDrag } from "@/modules/ban-do/hooks/use-sheet-drag";
import Crumbs from "@/shared/ui/Crumbs";
import { useT } from "@/shared/i18n/client";
import type { Place } from "@/shared/types/database";
import BoundaryNote from "./explorer/BoundaryNote";
import ExplorerFilters from "./explorer/ExplorerFilters";
import MapSelection from "./explorer/MapSelection";
import OfficeDetails from "./explorer/OfficeDetails";
import PlaceList from "./explorer/PlaceList";
import PlacePanel from "./explorer/PlacePanel";
import SheetHeading from "./explorer/SheetHeading";
import { ThangBinhMap } from "./MapWrapper";

export default function ExplorerClient({ all, offices }: { all: Place[]; offices: Office[] }) {
  const t = useT();
  const view = useExplorer(all, offices);
  const { savedView, sheet, hasSelection, isListHidden, mobileFilters, active, activeOffices, mapArea } = view;
  const explorer = useRef<HTMLElement>(null);
  const results = useRef<HTMLElement>(null);
  const dragHandlers = useSheetDrag({ explorer, results, maxSheet: view.maxSheet, setSheet: view.setSheet });
  return (
    <main
      ref={explorer}
      className={`explorer tb-map-explorer sheet-${sheet}${hasSelection ? " has-selection" : ""}${isListHidden ? " is-list-hidden" : ""}`}
    >
      <aside className="side">
        <h1 className="sr">{savedView ? t("Địa điểm đã lưu") : t("Bản đồ Thăng Bình")}</h1>
        <section className="filters">
          <ExplorerFilters explorer={view} all={all} />
          <button
            className="mobile-filters"
            aria-label={t("Bộ lọc")}
            aria-controls="map-extra-filters"
            aria-expanded={mobileFilters}
            onClick={() => view.showFilters(!mobileFilters)}
          >
            <SlidersHorizontal size={18} />
          </button>
        </section>
        <section ref={results} className="results" aria-label={t("Kết quả trên bản đồ")}>
          <button
            className="sheet-handle"
            aria-label={t("Đổi chiều cao bảng kết quả")}
            aria-expanded={sheet > 0}
            aria-controls={hasSelection ? "map-place-panel" : "map-results-list"}
            {...dragHandlers}
          >
            <span />
          </button>
          <SheetHeading explorer={view} />
          {active && <PlacePanel explorer={view} place={active} />}
          {activeOffices.length > 0 && (
            <div className="tb-map-place tb-map-office-panel" id="map-place-panel">
              <OfficeDetails offices={activeOffices} />
            </div>
          )}
          <PlaceList explorer={view} />
        </section>
        <BoundaryNote layers={view.layers} />
      </aside>
      <section className="map-pane" aria-label={t("Bản đồ Thăng Bình")}>
        <Crumbs path="/ban-do" />
        <button
          type="button"
          className="side-toggle"
          onClick={() => view.setListHidden(!isListHidden)}
          aria-expanded={!isListHidden}
          aria-label={isListHidden ? t("Hiện danh sách") : t("Ẩn danh sách")}
          title={isListHidden ? t("Hiện danh sách") : t("Ẩn danh sách")}
        >
          {isListHidden ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <ThangBinhMap
          area={mapArea}
          places={view.matches}
          offices={view.visibleOffices}
          officeMode={view.officeMode}
          selected={active}
          onSelect={(place) => view.choose(place, true)}
          selectedOffices={activeOffices}
          onSelectOffices={(rows) => view.chooseOffices(rows, true)}
          onClearSelection={view.closePlace}
          selectionRevision={view.selectionRevision}
          layers={view.layers}
          setLayers={view.setLayers}
          route={view.way.route}
          isFocused={view.isFocused}
        />
        <MapSelection explorer={view} />
      </section>
    </main>
  );
}
