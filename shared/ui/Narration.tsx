"use client";
import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { useLocale, useT } from "@/shared/i18n/client";

/** Đọc thuyết minh bằng giọng máy có sẵn trên thiết bị (Web Speech API). */
export default function Narration({ text }: { text: string }) {
  const locale = useLocale(),
    t = useT();
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    speechSynthesis.getVoices();
    return () => {
      speechSynthesis.cancel();
      setPlaying(false);
    };
  }, []);

  async function loadVoices() {
    if (speechSynthesis.getVoices().length) return speechSynthesis.getVoices();
    await new Promise((done) => {
      speechSynthesis.addEventListener("voiceschanged", done, { once: true });
      setTimeout(done, 1500);
    });
    return speechSynthesis.getVoices();
  }

  async function toggle() {
    speechSynthesis.cancel();
    if (playing) return setPlaying(false);
    const lang = locale === "en" ? "en" : "vi";
    const voices = await loadVoices();
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    setNote(voice ? "" : t("Thiết bị chưa có giọng đọc cho ngôn ngữ này."));
    if (!voice) return;
    // Chia câu vì một số trình duyệt ngắt đoạn đọc quá dài.
    const parts = text
      .replace(/^## /gm, "")
      .split(/(?<=[.!?…])\s+|\n+/)
      .filter(Boolean);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = locale === "en" ? "en-US" : "vi-VN";
      u.voice = voice;
      if (i === parts.length - 1) u.onend = () => setPlaying(false);
      speechSynthesis.speak(u);
    });
    setPlaying(true);
  }

  if (!supported) return null;
  return (
    <>
      <button type="button" className="outline narrate" onClick={toggle} aria-pressed={playing}>
        {playing ? <Square size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
        <span className="nr-long">{playing ? t("Dừng đọc") : t("Nghe thuyết minh")}</span>
        <span className="nr-short" aria-hidden="true">
          {playing ? t("Dừng") : t("Nghe")}
        </span>
      </button>
      {note && <small role="status">{note}</small>}
    </>
  );
}
