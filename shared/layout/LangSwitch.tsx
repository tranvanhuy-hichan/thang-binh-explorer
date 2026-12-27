"use client";
import { useLocale } from "@/shared/i18n/client";
import { LANG_COOKIE } from "@/shared/i18n";

export default function LangSwitch() {
  const locale = useLocale();
  const next = locale === "en" ? "vi" : "en";
  async function change() {
    document.cookie = `${LANG_COOKIE}=${next};path=/;max-age=31536000;samesite=lax`;
    // Trang đã lưu trong service worker còn ngôn ngữ cũ.
    try {
      for (const key of await caches.keys())
        if (key.endsWith("-pages") || key === "thang-binh-offline") await caches.delete(key);
    } catch {}
    window.location.reload();
  }
  return (
    <button
      type="button"
      className="lang-switch"
      onClick={change}
      lang={next}
      aria-label={next === "en" ? "Switch to English" : "Chuyển sang tiếng Việt"}
    >
      {next.toUpperCase()}
    </button>
  );
}
