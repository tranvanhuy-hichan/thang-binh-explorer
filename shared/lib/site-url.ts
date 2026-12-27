/* Địa chỉ công khai của trang, dùng cho sitemap, robots.txt và thẻ canonical.
   Bỏ qua SITE_URL trỏ về máy cục bộ: đặt nhầm như vậy trên máy chủ thì cả sơ đồ trang thành địa chỉ không ai mở được. */
const configured = process.env.SITE_URL ?? "";
const isLocal = /\/\/(localhost|127\.|0\.0\.0\.0)/.test(configured);

export const SITE_URL = (configured && !isLocal ? configured : "https://thangbinhquetoi.vercel.app").replace(
  /\/+$/,
  "",
);
