/** Cơ sở dữ liệu giới hạn số ảnh mỗi địa điểm (places.images). */
export const MAX_PLACE_IMAGES = 12;

/** Định vị sai số lớn hơn mức này thì không nhận: ghim sẽ lệch hơn cả vị trí đang có. */
export const MAX_ACCURACY_M = 100;

/** Khung bao quanh huyện Thăng Bình cũ, chừa rộng một chút ở rìa. */
export function isNearThangBinh(lat: number, lng: number): boolean {
  return lat >= 15.5 && lat <= 15.9 && lng >= 108.15 && lng <= 108.6;
}
