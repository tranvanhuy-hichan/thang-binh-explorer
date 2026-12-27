"use client";
import { useState } from "react";
import { filterOffices } from "@/modules/cam-nang/offices";
import type { Office } from "@/modules/cam-nang/queries";
import { useSavedPlaces } from "@/modules/dia-diem/hooks/use-saved-places";
import {
  discoveryFilters,
  discoveryHref,
  filterDiscovery,
  officeDirectoryHref,
  updateDiscovery,
} from "@/modules/dia-diem/discovery";
import { useSite } from "@/shared/content/site-context";
import { useT } from "@/shared/i18n/client";
import { usePageParams } from "@/shared/lib/nav";
import { useSearchText } from "@/shared/lib/use-search-text";
import type { Place } from "@/shared/types/database";
import { useRoute } from "@/modules/ban-do/components/useRoute";

/** Trạng thái và thao tác của màn hình bản đồ: bộ lọc, mục đang chọn, chiều cao bảng kết quả. */
export function useExplorer(all: Place[], offices: Office[]) {
  const t = useT();
  const site = useSite();
  const { services } = site;
  const params = usePageParams();
  const discovery = discoveryFilters(params, site);
  const { query: q, area, cat, onlySaved: savedView, officeMode, suggestedCommune, sort } = discovery;
  const [searchText, setSearchText] = useSearchText(q);
  const service = officeMode ? discovery.service : "";
  const { saved, toggle } = useSavedPlaces();
  const [selected, select] = useState<Place | null>(null),
    [selectedOffices, selectOffices] = useState<Office[]>([]),
    [layers, setLayers] = useState({ current: true, old: false, fill: true }),
    [sheet, setSheet] = useState(0),
    [isListHidden, setListHidden] = useState(false),
    [selectionRevision, setSelectionRevision] = useState(0),
    [mobileFilters, showFilters] = useState(false);
  const { places: base } = filterDiscovery(all, [], saved, discovery, site);
  const officeResults = filterOffices(offices, q, area, service);
  const visibleOffices = !savedView && (!cat || officeMode) ? officeResults : [];
  const matches = base.filter((p) => !cat || p.category === cat),
    active = matches.find((p) => p.id === selected?.id) || null;
  const activeOffices = visibleOffices.filter((office) =>
    selectedOffices.some((item) => item.name === office.name && item.code === office.code),
  );
  const hasSelection = !!active || activeOffices.length > 0;
  const officeTitle =
    activeOffices.length === 1 ? activeOffices[0].title : t("{n} cơ quan", { n: activeOffices.length });
  const officeArea = [...new Set(activeOffices.map((office) => t("Xã {name}", { name: office.name })))].join(" · ");
  const way = useRoute(active ? { lat: active.lat, lng: active.lng } : null);
  const mapArea = area || suggestedCommune?.name || "";
  const resultCount = [
    !officeMode && t("{n} địa điểm", { n: matches.length }),
    (officeMode || visibleOffices.length > 0) && t("{n} cơ quan", { n: visibleOffices.length }),
  ]
    .filter(Boolean)
    .join(" · ");
  const directoryHref = officeMode
    ? officeDirectoryHref(services, area, q, service)
    : discoveryHref("/kham-pha", params, { xa: area });
  const resultTitle = savedView ? t("Đã lưu") : officeMode ? t("Cơ quan") : t("Khám phá Thăng Bình");
  const maxSheet = hasSelection ? 1 : 2;
  if (sort === "az") matches.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  function reset() {
    select(null);
    selectOffices([]);
    updateDiscovery({ q: "", cat: "", xa: "", service: "" });
  }
  const [isFocusRequested, setFocused] = useState(false);
  // Đóng thông tin hoặc đổi bộ lọc làm mất mục đang chọn thì mọi ghim hiện lại.
  const isFocused = isFocusRequested && hasSelection;
  function choose(p: Place, fromMap = false) {
    setFocused(!fromMap);
    select(p);
    selectOffices([]);
    setSelectionRevision((value) => value + 1);
    setSheet(1);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      showFilters(false);
    } else if (fromMap) {
      document.getElementById("card-" + p.id)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }
  function chooseOffices(rows: Office[], fromMap = false) {
    // Cơ quan chưa ghim thì không có gì để phóng tới, giữ nguyên các ghim khác.
    setFocused(!fromMap && rows.some((office) => typeof office.lat === "number"));
    select(null);
    selectOffices(rows);
    setSelectionRevision((value) => value + 1);
    setSheet(1);
    showFilters(false);
  }
  function closePlace() {
    select(null);
    selectOffices([]);
    setSheet(0);
  }
  function toggleList() {
    if (hasSelection) {
      select(null);
      selectOffices([]);
      setSheet(2);
    } else {
      setSheet(sheet === 0 ? 2 : 0);
    }
  }
  /** Nhấn Enter ở ô tìm: bỏ chọn và mở bảng kết quả. */
  function submitSearch() {
    select(null);
    selectOffices([]);
    setSheet(1);
  }
  return {
    q,
    area,
    cat,
    savedView,
    officeMode,
    service,
    mapArea,
    searchText,
    setSearchText,
    submitSearch,
    saved,
    toggle,
    base,
    matches,
    active,
    activeOffices,
    officeResults,
    visibleOffices,
    hasSelection,
    officeTitle,
    officeArea,
    resultCount,
    resultTitle,
    directoryHref,
    maxSheet,
    way,
    sheet,
    setSheet,
    layers,
    setLayers,
    isListHidden,
    setListHidden,
    mobileFilters,
    showFilters,
    selectionRevision,
    isFocused,
    choose,
    chooseOffices,
    closePlace,
    toggleList,
    reset,
  };
}

export type ExplorerState = ReturnType<typeof useExplorer>;
