/** Ghi công ảnh theo tên tệp gốc, kể cả sau khi chuyển ảnh lên Cloudinary. */
import localPhotos from "./local-photos.json";
import { originalMediaPath } from "./media";

export type PhotoCredit = { file: string; by: string; license: string; description: string };
export const photoCredits: Record<string, PhotoCredit> = {
  "/images/temple.webp": { file: "Tháp_Đồng_Dương_2.jpg", by: "Tycho", license: "CC BY-SA 3.0", description: "Tháp Đồng Dương" },
  "/images/dong-duong-bo.webp": { file: "Tháp_Đồng_Dương.jpg", by: "Tycho", license: "CC BY-SA 3.0", description: "Bò thả giữa phế tích Đồng Dương" },
  "/images/dong-duong-2011.webp": { file: "Đồng_Dương_2011.jpg", by: "Lê Thy", license: "CC BY 3.0", description: "Hoa văn trên tháp Đồng Dương" },
  "/images/ha-lam-2010.webp": { file: "Thị_trấn_Hà_Lam,_Thăng_Bình,_Quảng_Nam.JPG", by: "Nguyễn Đông Sơn", license: "CC BY-SA 3.0", description: "Thị trấn Hà Lam, chụp năm 2010" },
  "/images/dong-duong-1902.webp": { file: "Đồng_Dương,_Court_I,_main_tower.jpg", by: "Charles Carpeaux", license: "Public domain", description: "Tháp chính ở Đồng Dương, ảnh chụp năm 1902" },
  "/images/noodles.webp": { file: "Mi_Quang_1A_Danang.jpg", by: "Jpatokal", license: "CC BY-SA 4.0", description: "Ảnh minh họa mì Quảng" },
  "/images/cracker.webp": { file: "Banh_dap.jpg", by: "Meoooooooooo", license: "CC BY-SA 4.0", description: "Ảnh minh họa bánh đập" },
  "/images/beach.webp": { file: "Bai_bien_My_Khe.jpg", by: "Viethavvh", license: "Public domain", description: "Ảnh minh họa bờ biển miền Trung, chụp tại Mỹ Khê" },
};

export function getPhotoCredit(path: string | undefined) {
  if (!path) return null;
  const source = originalMediaPath(path);
  if (!source.startsWith("/images/")) return null;
  const local = localPhotos[source as keyof typeof localPhotos];
  if (local) return local;
  const credit = photoCredits[source];
  if (!credit) return null;
  return {
    description: credit.description,
    by: `${credit.by} · ${credit.license}`,
    url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file)}`,
  };
}
