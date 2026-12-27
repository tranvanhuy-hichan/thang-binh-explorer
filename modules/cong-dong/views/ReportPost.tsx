"use client";
import { useState } from "react";
import { Flag } from "lucide-react";
import { reportPost } from "@/modules/cong-dong/controllers/board.controller";
import { useT } from "@/shared/i18n/client";

export default function ReportPost({ id }: { id: string }) {
  const t = useT();
  const [sent, setSent] = useState(false);
  async function report() {
    if (!window.confirm(t("Báo tin này là sai hoặc xấu?"))) return;
    const result = await reportPost(id);
    if (result.ok) setSent(true);
    else window.alert(result.message);
  }
  return (
    <button type="button" className="bt-report" disabled={sent} onClick={() => void report()}>
      <Flag size={14} aria-hidden="true" /> {sent ? t("Đã báo") : t("Báo tin xấu")}
    </button>
  );
}
