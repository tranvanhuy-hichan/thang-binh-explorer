import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { LEVEL_TEXT, type Level } from "@/modules/tien-ich/storm";

const ICONS = { none: CircleCheck, watch: CircleAlert, danger: TriangleAlert };

/** Một dòng tình hình bão lũ. */
export default async function StormStatus({ level }: { level: Level | null }) {
  const t = await getT();
  const Icon = level ? ICONS[level] : CircleAlert;
  return (
    <p className={"storm-line is-" + (level ?? "unknown")}>
      <Icon size={20} aria-hidden="true" />
      <span>{t(level ? LEVEL_TEXT[level] : "Chưa lấy được dữ liệu bão lũ")}</span>
    </p>
  );
}
