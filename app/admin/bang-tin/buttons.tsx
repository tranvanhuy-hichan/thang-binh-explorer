"use client";
import { useState } from "react";
import { moderatePost, setStorm } from "./actions";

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
        <button key={action} className={index === 0 ? "btn" : "outline"} disabled={isBusy} onClick={() => void run(() => moderatePost(action, id))}>{label}</button>
      ))}
      {error && <span className="adm-error" role="alert">{error}</span>}
    </>
  );
}

export function StormToggle({ isOn }: { isOn: boolean }) {
  const { isBusy, error, run } = useRun();
  return (
    <p>
      <button className={isOn ? "outline" : "btn"} disabled={isBusy} onClick={() => void run(() => setStorm(!isOn))}>
        {isOn ? "Tắt chế độ mùa bão" : "Bật chế độ mùa bão"}
      </button>
      {error && <span className="adm-error" role="alert">{error}</span>}
    </p>
  );
}
