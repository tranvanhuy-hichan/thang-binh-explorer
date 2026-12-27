"use client";
import { useT } from "@/shared/i18n/client";
import { useState } from "react";
import { Copy } from "lucide-react";
export function CopyCoords({ value }: { value: string }) {
  const t = useT();

  const [msg, setMsg] = useState("");
  return (
    <button
      className="inline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setMsg(t("Đã sao chép"));
        } catch {
          setMsg(t("Hãy chọn tọa độ để sao chép"));
        }
      }}
    >
      {value}
      <Copy size={13} />
      <small aria-live="polite">{msg}</small>
    </button>
  );
}
