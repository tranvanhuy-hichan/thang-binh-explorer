import Link from "next/link";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { getT } from "@/shared/i18n/server";

export default async function StormAlert() {
  const t = await getT();
  return (
    <Link className="bt-alert" href="/cong-dong?tin=flood#bang-tin">
      <i>
        <TriangleAlert size={18} aria-hidden="true" />
      </i>
      <span>{t("Đang mùa bão lũ: xem điểm ngập và số khẩn cấp")}</span>
      <ChevronRight size={18} aria-hidden="true" />
    </Link>
  );
}
