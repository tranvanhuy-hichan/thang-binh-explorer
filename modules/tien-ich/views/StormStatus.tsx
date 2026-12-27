import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { LEVEL_TEXT, type Level } from "@/modules/tien-ich/models/storm";

const ICONS = { none: CircleCheck, watch: CircleAlert, danger: TriangleAlert };

/** Một dòng tình hình bão lũ; có href thì bấm được. */
export default async function StormStatus({ level, href }: { level: Level | null; href?: string }) {
  const t = await getT();
  const Icon = level ? ICONS[level] : CircleAlert;
  const content = (
    <>
      <Icon size={20} aria-hidden="true" />
      <span>{t(level ? LEVEL_TEXT[level] : "Chưa lấy được dữ liệu bão lũ")}</span>
    </>
  );
  const className = "storm-line is-" + (level ?? "unknown");
  return href ? (
    <a href={href} className={className}>
      {content}
    </a>
  ) : (
    <p className={className}>{content}</p>
  );
}
