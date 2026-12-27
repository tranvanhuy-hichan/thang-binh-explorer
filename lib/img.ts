/** Ảnh Cloudinary thu về đúng cỡ hiển thị và định dạng nhẹ nhất trình duyệt hỗ trợ. Ảnh nơi khác giữ nguyên. */
export function photo(url: string, width: number): string;
export function photo(url: string | undefined, width: number): string | undefined;
export function photo(url: string | undefined, width: number) {
  return (
    url?.replace(
      /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/,
      `$1f_auto,q_auto,c_limit,w_${width}/`,
    ) || undefined
  );
}
const WIDTHS = [800, 1200, 2000];
export function photoSet(url?: string) {
  if (!url || photo(url, 1) === url) return undefined;
  return WIDTHS.map((w) => `${photo(url, w)} ${w}w`).join(", ");
}
