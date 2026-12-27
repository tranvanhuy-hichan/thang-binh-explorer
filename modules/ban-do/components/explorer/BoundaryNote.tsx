"use client";
import { Layers } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import type { ExplorerState } from "@/modules/ban-do/hooks/use-explorer";

function boundaryLabel({ current, old }: ExplorerState["layers"]) {
  if (current && old) return "Đang so sánh ranh giới hiện tại và ranh giới cũ minh họa";
  if (current) return "Đang xem ranh giới xã hiện tại";
  if (old) return "Đang xem ranh giới xã cũ minh họa";
  return "Đã ẩn ranh giới xã";
}

export default function BoundaryNote({ layers }: { layers: ExplorerState["layers"] }) {
  const t = useT();
  return (
    <div className="side-foot">
      <Layers size={13} />
      {t(boundaryLabel(layers))}
    </div>
  );
}
