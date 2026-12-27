"use client";
import { useState } from "react";
import { useT } from "@/shared/i18n/client";
import { maxBytes, uploadPhoto } from "@/shared/lib/cloudinary";

export type Photo = { id: string; name: string; progress: number; url?: string; error?: string };

export const MAX_PHOTOS = 3;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Chọn ảnh, tải lên Cloudinary và theo dõi tiến độ từng ảnh. */
export function usePhotoUpload(setError: (message: string) => void) {
  const t = useT();
  const [photos, setPhotos] = useState<Photo[]>([]);

  function updatePhoto(id: string, changes: Partial<Photo>) {
    setPhotos((current) => current.map((photo) => (photo.id === id ? { ...photo, ...changes } : photo)));
  }

  async function uploadOne(file: File, id: string) {
    try {
      const url = await uploadPhoto(file, (progress) => updatePhoto(id, { progress }));
      updatePhoto(id, { url, progress: 100 });
    } catch (error) {
      updatePhoto(id, { error: error instanceof Error ? error.message : t("Tải ảnh thất bại.") });
    }
  }

  async function addPhotos(files: File[]) {
    setError("");
    if (photos.length + files.length > MAX_PHOTOS) {
      setError(t("Mỗi địa điểm được gửi tối đa 3 ảnh."));
      return;
    }
    if (files.some((file) => file.size > maxBytes || !PHOTO_TYPES.includes(file.type))) {
      setError(t("Mỗi ảnh phải là JPG, PNG, WebP hoặc AVIF và tối đa 3 MB."));
      return;
    }
    const added = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, progress: 0 }));
    setPhotos((current) => [...current, ...added]);
    await Promise.all(files.map((file, index) => uploadOne(file, added[index].id)));
  }

  function removePhoto(id: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
  }

  return {
    photos,
    addPhotos,
    removePhoto,
    clearPhotos: () => setPhotos([]),
    isUploading: photos.some((photo) => !photo.url && !photo.error),
  };
}
