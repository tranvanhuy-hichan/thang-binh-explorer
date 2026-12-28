"use client";
import Link from "next/link";
import { useT } from "@/shared/i18n/client";
import Crumbs from "@/shared/ui/Crumbs";

export const LIST_TABS = [
  { key: "cup-dien", label: "Cúp điện" },
  { key: "danh-ba", label: "Danh bạ" },
] as const;
export type ListTab = (typeof LIST_TABS)[number]["key"];

type Props = {
  current: ListTab | "thoi-tiet";
  /** Có thì đổi tab tại chỗ, không tải lại; không có thì các tab là liên kết. */
  onShow?: (key: ListTab) => void;
  isOverMap?: boolean;
};

/** Hàng đường dẫn và tab chung của mục Tiện ích: Thời tiết là trang bản đồ riêng, hai mục kia chung một trang. */
export default function UtilityBar({ current, onShow, isOverMap = false }: Props) {
  const t = useT();
  return (
    <div className={isOverMap ? "sec-bar is-over" : "sec-bar"}>
      <Crumbs path={current === "thoi-tiet" ? "/thoi-tiet" : "/tien-ich"} />
      <nav className="sec-tabs" aria-label={t("Tiện ích")}>
        <Link href="/thoi-tiet" aria-current={current === "thoi-tiet" ? "page" : undefined}>
          {t("Thời tiết")}
        </Link>
        {LIST_TABS.map(({ key, label }) => {
          if (!onShow) {
            return (
              <Link key={key} href={"/tien-ich?tab=" + key}>
                {t(label)}
              </Link>
            );
          }
          return (
            <button type="button" key={key} aria-pressed={current === key} onClick={() => onShow(key)}>
              {t(label)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
