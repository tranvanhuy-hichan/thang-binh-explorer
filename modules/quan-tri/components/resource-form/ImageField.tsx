"use client";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { maxBytes, uploadPhoto } from "@/shared/lib/cloudinary";
import { photo } from "@/shared/lib/img";

export default function ImageField({
  value,
  onChange,
  onBusy,
  label,
  crop,
}: {
  crop?: string;
  value: string;
  onChange: (v: string) => void;
  onBusy: (b: boolean) => void;
  label: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > maxBytes) return setError("Ảnh tối đa 3 MB.");
    setProgress(0);
    onBusy(true);
    try {
      onChange(await uploadPhoto(file, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải ảnh thất bại.");
    } finally {
      setProgress(null);
      onBusy(false);
    }
  }
  function uploadLabel() {
    if (progress !== null) return `Đang tải ${progress}%`;
    return value ? "Đổi ảnh" : "Tải ảnh lên";
  }
  return (
    <div className="af-image">
      <div className="af-image-preview">
        {value ? (
          <a href={value} target="_blank" rel="noreferrer">
            <img src={photo(value, 800)} alt="" style={{ objectPosition: crop || "center" }} />
          </a>
        ) : (
          <ImagePlus size={24} />
        )}
      </div>
      <div className="af-image-tools">
        <label className="outline af-file">
          {uploadLabel()}
          <input
            type="file"
            aria-label={label}
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={progress !== null}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {value && (
          <button type="button" className="af-link" onClick={() => onChange("")}>
            Bỏ ảnh
          </button>
        )}
        <details className="af-url">
          <summary>Dùng đường dẫn ảnh có sẵn</summary>
          <input
            value={value}
            aria-label={label + " (đường dẫn)"}
            placeholder="https://res.cloudinary.com/…"
            onChange={(e) => onChange(e.target.value.trim())}
          />
        </details>
        {error && (
          <small className="adm-error" role="alert">
            {error}
          </small>
        )}
      </div>
    </div>
  );
}
