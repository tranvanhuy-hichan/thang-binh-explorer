"use client";
import { useEffect } from "react";
import { Pause, Play } from "lucide-react";
import { useLocale, useT } from "@/shared/i18n/client";

const PLAY_MS = 900;

type Props = {
  times: string[];
  first: number;
  frame: number;
  isPlaying: boolean;
  onChange: (frame: number) => void;
  onPlay: (isPlaying: boolean) => void;
};

/** Thanh thời gian; bấm chạy thì các mốc tự tiến, hết thì quay về hiện tại. */
export default function Timeline({ times, first, frame, isPlaying, onChange, onPlay }: Props) {
  const t = useT();
  const locale = useLocale();
  const label = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(times[frame] + ":00+07:00"));

  // Nhãn ngày dưới thanh kéo, rộng theo số mốc còn lại của ngày đó.
  const weekday = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", { weekday: "short", timeZone: "UTC" });
  const days: { key: string; name: string; frames: number }[] = [];
  for (const time of times.slice(first)) {
    const key = time.slice(0, 10);
    if (days.at(-1)?.key === key) days[days.length - 1].frames++;
    else days.push({ key, name: weekday.format(new Date(key)), frames: 1 });
  }

  useEffect(() => {
    if (!isPlaying) return;
    const next = frame + 1 < times.length ? frame + 1 : first;
    const timer = setTimeout(() => onChange(next), PLAY_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, frame, first, times.length, onChange]);

  return (
    <div className="wm-time">
      <button type="button" aria-label={t(isPlaying ? "Tạm dừng" : "Chạy dự báo")} onClick={() => onPlay(!isPlaying)}>
        {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
      <span className="wm-track">
        <input
          type="range"
          min={first}
          max={times.length - 1}
          value={frame}
          aria-label={t("Thời điểm dự báo")}
          aria-valuetext={label}
          onChange={(event) => {
            onPlay(false);
            onChange(Number(event.target.value));
          }}
        />
        <span className="wm-days" aria-hidden="true">
          {days.map((day) => (
            <i key={day.key} style={{ flexGrow: day.frames }}>
              {day.name}
            </i>
          ))}
        </span>
      </span>
      <b>{label}</b>
    </div>
  );
}
