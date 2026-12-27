"use client";
import { Check, ImagePlus, MapPin, Send } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { categories } from "@/modules/dia-diem/categories";
import type { ContributeFormState } from "@/modules/dia-diem/hooks/use-contribute-form";

export default function PreviewPanel({ form }: { form: ContributeFormState }) {
  const t = useT();
  const { values, photos, checks, error, isSending, isUploading, isReady } = form;
  const cat = values.category ? categories[values.category as keyof typeof categories] : null;
  const cover = photos.find((photo) => photo.url)?.url;

  function submitLabel() {
    if (isSending) return "Đang gửi…";
    if (isUploading) return "Đang tải ảnh…";
    return "Gửi địa điểm để duyệt";
  }

  return (
    <aside className="ct-side">
      <div className="ct-preview">
        <p className="ct-label">{t("Xem trước")}</p>
        <div className="ct-card">
          <div className="ct-cover">
            {cover ? <img src={cover} alt="" /> : <span>{cat ? <cat.icon size={34} /> : <ImagePlus size={34} />}</span>}
          </div>
          <small>
            {cat ? cat.label : t("Danh mục")} · {values.commune || t("Xã")}
          </small>
          <h3>{values.name.trim() || t("Tên địa điểm")}</h3>
          <p>{values.short.trim() || t("Mô tả ngắn của địa điểm sẽ hiện ở đây.")}</p>
          <span className="ct-by">
            {t("Ghi bởi")} {values.who.trim() || t("Người con Thăng Bình")}
          </span>
        </div>
      </div>
      <div className="ct-check">
        <p className="ct-label">
          {t("Hoàn thành {n}/{n2}", { n: checks.filter(([, isOk]) => isOk).length, n2: checks.length })}
        </p>
        <ul>
          {checks.map(([step, ok]) => (
            <li key={step} className={ok ? "ok" : ""}>
              <span>{ok ? <Check size={13} /> : <MapPin size={11} />}</span>
              {t(step)}
            </li>
          ))}
        </ul>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button form="contribute-form" className="btn" disabled={isSending || isUploading || !isReady}>
          <Send size={16} />
          {t(submitLabel())}
        </button>
        {!isReady && <small>{t("Hoàn thành các mục bắt buộc để gửi.")}</small>}
      </div>
    </aside>
  );
}
