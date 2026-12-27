"use client";
import { ImagePlus, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { MAX_PHOTOS } from "@/modules/dia-diem/hooks/use-photo-upload";
import type { ContributeFormState } from "@/modules/dia-diem/hooks/use-contribute-form";

export default function PhotoStep({ form }: { form: ContributeFormState }) {
  const t = useT();
  const { values, change, photos, addPhotos, removePhoto } = form;
  return (
    <section className="ct-step">
      <h2>
        <span>4</span>
        {t("Ảnh và người đóng góp")}
      </h2>
      <label className={"ct-drop" + (photos.length >= MAX_PHOTOS ? " full" : "")}>
        <ImagePlus size={28} />
        <b>{t("Thêm ảnh")}</b>
        <small>{t("Tối đa 3 ảnh JPG, PNG, WebP hoặc AVIF, mỗi ảnh tối đa 3 MB.")}</small>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          disabled={photos.length >= MAX_PHOTOS}
          onChange={(e) => {
            void addPhotos(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
      </label>
      {photos.length > 0 && (
        <div className="ct-photos">
          {photos.map((p) => (
            <div key={p.id} className="ct-photo">
              {p.url ? (
                <img src={p.url} alt={t("Ảnh đã tải")} />
              ) : (
                <div className="ct-photo-wait">{p.error ? t("Lỗi") : p.progress + "%"}</div>
              )}
              <button type="button" aria-label={t("Bỏ ") + p.name} onClick={() => removePhoto(p.id)}>
                <X size={14} />
              </button>
              {p.error && <small>{p.error}</small>}
            </div>
          ))}
        </div>
      )}
      <div className="form-grid">
        <label className="wide">
          {t("Tên người đóng góp")}
          <input
            name="contributor_name"
            value={values.who}
            onChange={(e) => change({ who: e.target.value })}
            placeholder={t("Người con Thăng Bình")}
          />
        </label>
        <label className="wide">
          {t("Ghi chú thổ địa")}
          <textarea
            name="contributor_note"
            rows={2}
            placeholder={t("Mẹo nhỏ mà chỉ người địa phương biết (không bắt buộc).")}
          />
        </label>
      </div>
    </section>
  );
}
