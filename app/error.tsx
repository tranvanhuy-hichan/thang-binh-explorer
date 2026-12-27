"use client";
import { useT } from "@/shared/i18n/client";
export default function PageError({ reset }: { reset: () => void }) {
  const t = useT();

  return (
    <main className="document narrow">
      <h1>{t("Chưa tải được dữ liệu")}</h1>
      <p className="lead">{t("Kết nối hiện bị gián đoạn. Bạn có thể thử tải lại trang.")}</p>
      <button className="btn" onClick={reset}>
        {t("Tải lại")}
      </button>
    </main>
  );
}
