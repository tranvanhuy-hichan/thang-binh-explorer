"use client";
import { useState } from "react";
import { moderate } from "@/modules/quan-tri/controllers/moderation.controller";

export default function ModerateButtons({ id, actions }: { id: string; actions: [action: string, label: string][] }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action: string) {
    setBusy(true);
    try {
      setError(await moderate(action, id));
    } catch {
      setError("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {actions.map(([action, label], i) => (
        <button key={action} className={i === 0 ? "btn" : "outline"} disabled={busy} onClick={() => void run(action)}>
          {label}
        </button>
      ))}
      {error && (
        <span className="adm-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
