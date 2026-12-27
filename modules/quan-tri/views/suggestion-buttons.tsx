"use client";
import { useState } from "react";
import {
  moderateSuggestion,
  type SuggestionAction,
} from "@/modules/quan-tri/controllers/suggestion-moderation.controller";

export default function SuggestionButtons({ id, isPhoto }: { id: string; isPhoto: boolean }) {
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: SuggestionAction) {
    setBusy(true);
    try {
      setError(await moderateSuggestion(action, id));
    } catch {
      setError("Không thể kết nối. Vui lòng thử lại.");
    }
    setBusy(false);
  }

  return (
    <>
      {isPhoto && (
        <button
          className="outline"
          disabled={isBusy}
          onClick={() => {
            if (window.confirm("Gỡ ảnh này khỏi địa điểm?")) void run("remove");
          }}
        >
          Gỡ ảnh
        </button>
      )}
      {!isPhoto && (
        <button className="btn" disabled={isBusy} onClick={() => void run("approve")}>
          Duyệt
        </button>
      )}
      {!isPhoto && (
        <button className="outline" disabled={isBusy} onClick={() => void run("reject")}>
          Từ chối
        </button>
      )}
      {error && (
        <span className="adm-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
