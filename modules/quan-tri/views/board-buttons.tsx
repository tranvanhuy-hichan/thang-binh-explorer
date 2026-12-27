"use client";
import { useState } from "react";
import { CloudRain } from "lucide-react";
import { moderatePost, setStorm } from "@/modules/quan-tri/controllers/board-moderation.controller";

function useRun() {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(job: () => Promise<string>) {
    setIsBusy(true);
    try {
      setError(await job());
    } catch {
      setError("Không thể kết nối. Vui lòng thử lại.");
    }
    setIsBusy(false);
  }
  return { isBusy, error, run };
}

export function PostButtons({ id, actions }: { id: string; actions: [action: string, label: string][] }) {
  const { isBusy, error, run } = useRun();
  return (
    <>
      {actions.map(([action, label], index) => (
        <button
          key={action}
          className={index === 0 ? "btn" : "outline"}
          disabled={isBusy}
          onClick={() => void run(() => moderatePost(action, id))}
        >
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

export function StormToggle({ isOn }: { isOn: boolean }) {
  const { isBusy, error, run } = useRun();
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        className="sw"
        disabled={isBusy}
        onClick={() => void run(() => setStorm(!isOn))}
      >
        <CloudRain size={22} aria-hidden="true" />
        <span>
          <b>Chế độ mùa bão</b>
          <small>{isOn ? "Đang bật" : "Đang tắt"}</small>
        </span>
        <i aria-hidden="true" />
      </button>
      {error && (
        <p className="adm-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
