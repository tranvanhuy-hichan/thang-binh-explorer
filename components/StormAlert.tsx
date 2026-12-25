import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { getT } from "@/lib/i18n/server";

export default async function StormAlert() {
  const t = await getT();
  return (
    <Link className="bt-alert" href="/cong-dong?tin=flood#bang-tin">
      <TriangleAlert size={18} aria-hidden="true" />
      <span>{t("Đang mùa bão lũ: xem điểm ngập và số khẩn cấp")}</span>
    </Link>
  );
}
