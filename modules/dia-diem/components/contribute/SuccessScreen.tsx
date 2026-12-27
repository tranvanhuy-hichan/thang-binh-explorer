"use client";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useT } from "@/shared/i18n/client";

export default function SuccessScreen({ onReset }: { onReset: () => void }) {
  const t = useT();
  return (
    <main className="document narrow success">
      <CheckCircle2 />
      <h1>{t("Cảm ơn bạn đã góp một địa điểm!")}</h1>
      <p>
        {t(
          "Địa điểm đang trong hàng Chờ duyệt. Sau khi quản trị viên duyệt, mọi người sẽ tìm thấy địa điểm trên bản đồ.",
        )}
      </p>
      <div className="actions">
        <Link className="outline" href="/">
          {t("Quay lại khám phá")}
        </Link>
        <button className="btn" onClick={onReset}>
          {t("Gửi địa điểm khác")}
        </button>
      </div>
    </main>
  );
}
