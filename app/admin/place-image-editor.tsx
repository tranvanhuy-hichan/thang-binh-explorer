"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Pencil, X } from "lucide-react";
import { maxBytes, uploadPhoto } from "@/lib/cloudinary";

type ImageDraft = {
  id: string;
  url?: string;
  progress: number;
  uploading?: boolean;
  error?: string;
};

const formats = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export default function PlaceImageEditor({ images, onBlockedChange }: {
  images: string[];
  onBlockedChange: (blocked: boolean) => void;
}) {
  const [drafts, setDrafts] = useState<ImageDraft[]>(() => images.map((url, i) => ({ id: `existing-${i}`, url, progress: 100 })));
  const [message, setMessage] = useState("");

  const uploaded = drafts.flatMap((image) => image.url ? [image.url] : []);
  const changed = uploaded.length !== images.length || uploaded.some((url, i) => url !== images[i]);
  const blocked = drafts.some((image) => image.uploading || image.error);

  useEffect(() => onBlockedChange(blocked), [blocked, onBlockedChange]);

  async function addFiles(files: File[], replace?: ImageDraft) {
    if (!files.length) return;
    setMessage("");
    if (drafts.length + files.length - (replace ? 1 : 0) > 3) {
      setMessage("Mỗi địa điểm được lưu tối đa 3 ảnh.");
      return;
    }
    if (files.some((file) => file.size > maxBytes || !formats.includes(file.type))) {
      setMessage("Chọn ảnh JPG, PNG, WebP hoặc AVIF tối đa 3 MB.");
      return;
    }
    const items: ImageDraft[] = files.map(() => ({ id: crypto.randomUUID(), url: replace?.url, uploading: true, progress: 0 }));
    setDrafts((current) => replace
      ? current.map((image) => image.id === replace.id ? items[0] : image)
      : [...current, ...items]);
    await Promise.all(files.map(async (file, i) => {
      const update = (patch: Partial<ImageDraft>) => setDrafts((current) => current.map((image) => image.id === items[i].id ? { ...image, ...patch } : image));
      try {
        const url = await uploadPhoto(file, (progress) => update({ progress }));
        update({ url, uploading: false, progress: 100 });
      } catch (error) {
        update({ uploading: false, error: error instanceof Error ? error.message : "Tải ảnh thất bại." });
      }
    }));
  }

  return <section className="ad-image-section">
    <h3>Ảnh địa điểm <small>{drafts.length}/3 ảnh</small></h3>
    <div className="ad-image-grid">
      {drafts.map((image, i) => <article className="ad-image-card" key={image.id}>
        <div className="ad-image-preview">
          {image.url ? <a href={image.url} target="_blank" rel="noreferrer"><img src={image.url} alt={`Ảnh địa điểm ${i + 1}`} /></a> : <ImagePlus size={25} />}
          {image.uploading && <span className="ad-image-progress" role="status">{image.progress}%</span>}
          {i === 0 && image.url && <span className="ad-image-cover">Ảnh bìa</span>}
        </div>
        <div className="ad-image-actions">
          <label className="ad-image-file" title="Thay ảnh">
            <Pencil size={13} /> Thay
            <input type="file" aria-label={`Thay ảnh ${i + 1}`} accept={formats.join(",")} disabled={image.uploading} onChange={(e) => {
              void addFiles(Array.from(e.target.files || []), image);
              e.target.value = "";
            }} />
          </label>
          <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} title="Bỏ ảnh" onClick={() => setDrafts((current) => current.filter((item) => item.id !== image.id))}><X size={15} /></button>
        </div>
        {image.error && <div className="ad-image-error" role="alert">
          <small>{image.error}</small>
          {image.url && <button type="button" onClick={() => setDrafts((current) => current.map((item) => item.id === image.id ? { ...item, error: undefined } : item))}>Giữ ảnh cũ</button>}
        </div>}
      </article>)}
      {drafts.length < 3 && <label className="ad-image-add ad-image-file">
        <ImagePlus size={24} />
        Thêm ảnh
        <input type="file" accept={formats.join(",")} multiple aria-label="Thêm ảnh địa điểm" onChange={(e) => {
          void addFiles(Array.from(e.target.files || []));
          e.target.value = "";
        }} />
      </label>}
    </div>
    {message && <p className="ad-image-error" role="alert">{message}</p>}
    <p className="ad-meta">Tối đa 3 ảnh, mỗi ảnh 3 MB.</p>
    {blocked && <input type="hidden" name="image_upload_blocked" value="1" />}
    {changed && <>
      <input type="hidden" name="images_updated" value="1" />
      {images.map((url, i) => <input type="hidden" key={`original-${i}`} name="original_image" value={url} />)}
      {uploaded.map((url, i) => <input type="hidden" key={`uploaded-${i}`} name="image" value={url} />)}
    </>}
  </section>;
}
