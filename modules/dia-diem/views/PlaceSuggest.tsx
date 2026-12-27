"use client";
import { useState } from "react";
import { ImagePlus, MapPinCheck } from "lucide-react";
import {
  suggestLocation,
  suggestPhoto,
  type SuggestionResult,
} from "@/modules/dia-diem/controllers/suggestion.controller";
import { uploadPhoto } from "@/shared/lib/cloudinary";
import { useT } from "@/shared/i18n/client";
import { getMyPosition } from "@/modules/ban-do/models/my-position";
import { shrinkImage } from "@/shared/lib/shrink-image";

/** Cho người đang đứng tại chỗ: gửi toạ độ thật và gửi ảnh (khi địa điểm còn chỗ cho ảnh). Quản trị duyệt rồi mới đổi địa điểm. */
export default function PlaceSuggest({ placeId, canSendPhoto }: { placeId: string; canSendPhoto: boolean }) {
  const t = useT();
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const [author, setAuthor] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);

  async function run(label: string, job: () => Promise<SuggestionResult>) {
    setBusy(label);
    setResult(null);
    try {
      setResult(await job());
    } catch (reason) {
      setResult({ ok: false, message: t((reason as Error).message) });
    }
    setBusy("");
  }

  function sendLocation() {
    if (!window.confirm(t("Bạn đang đứng đúng tại địa điểm này? Vị trí của bạn sẽ được gửi cho quản trị."))) return;
    void run(t("Đang lấy vị trí…"), async () => {
      const position = await getMyPosition();
      return suggestLocation(placeId, position.lat, position.lng, position.accuracy);
    });
  }

  function sendPhoto(file: File) {
    void run(t("Đang gửi ảnh…"), async () => {
      const url = await uploadPhoto(await shrinkImage(file), () => {});
      const sent = await suggestPhoto(placeId, url, author);
      if (sent.ok) setPhoto(null);
      return sent;
    });
  }

  return (
    <section className="sg">
      <b>{t("Bạn đang ở đây? Góp cho người sau")}</b>
      <div className="sg-buttons">
        <button type="button" onClick={sendLocation} disabled={busy !== ""}>
          <MapPinCheck size={16} aria-hidden="true" />
          {t("Tôi đang ở đây")}
        </button>
        {canSendPhoto && (
          <label className={busy !== "" ? "is-off" : undefined}>
            <ImagePlus size={16} aria-hidden="true" />
            {t("Gửi ảnh nơi này")}
            <input
              type="file"
              accept="image/*"
              disabled={busy !== ""}
              onChange={(event) => {
                setPhoto(event.target.files?.[0] ?? null);
                setResult(null);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {photo && (
        <div className="sg-photo">
          <p>{photo.name}</p>
          <input
            value={author}
            maxLength={80}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder={t("Tên người chụp (không bắt buộc)")}
            aria-label={t("Tên người chụp (không bắt buộc)")}
          />
          <button type="button" className="btn" onClick={() => sendPhoto(photo)} disabled={busy !== ""}>
            {t("Gửi")}
          </button>
        </div>
      )}
      {busy && <p role="status">{busy}</p>}
      {result && (
        <p role={result.ok ? "status" : "alert"} className={result.ok ? "sg-ok" : "sg-error"}>
          {result.message}
        </p>
      )}
    </section>
  );
}
