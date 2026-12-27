"use client";
import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { maxBytes, uploadPhoto } from "@/shared/lib/cloudinary";
import { useT } from "@/shared/i18n/client";

type Props = { image: string; onChange: (url: string) => void; onBusy: (isBusy: boolean) => void };

/** Ô chọn một ảnh: bấm hoặc kéo thả, có xem trước và nút bỏ ảnh. Ảnh được tải lên ngay khi chọn. */
export default function PhotoPicker({ image, onChange, onBusy }: Props) {
  const t = useT();
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/") || file.size > maxBytes) {
      setError(t("Mỗi ảnh phải là JPG, PNG, WebP hoặc AVIF và tối đa 3 MB."));
      return;
    }
    setProgress(0);
    onBusy(true);
    try {
      onChange(await uploadPhoto(file, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Tải ảnh thất bại."));
    }
    setProgress(null);
    onBusy(false);
  }

  return (
    <div className="pf-photo">
      <input type="hidden" name="image" value={image} />
      {image && (
        <div className="pf-preview">
          <img src={image} alt={t("Ảnh kèm tin")} />
          <button type="button" onClick={() => onChange("")}>
            <Trash2 size={15} aria-hidden="true" /> {t("Bỏ ảnh")}
          </button>
        </div>
      )}
      {!image && (
        <label
          className="pf-drop"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void upload(event.dataTransfer.files[0]);
          }}
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={progress !== null}
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <ImagePlus size={24} aria-hidden="true" />
          {progress === null && <b>{t("Thêm ảnh")}</b>}
          {progress === null && <small>{t("Không bắt buộc, tối đa 3 MB")}</small>}
          {progress !== null && <b>{t("Đang tải ảnh {n}%", { n: progress })}</b>}
        </label>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
