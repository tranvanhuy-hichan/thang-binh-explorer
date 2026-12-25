const DEFAULT_APP_URL = "https://thang-binh-explorer-psi.vercel.app";

/** Địa chỉ web mà ứng dụng mở. Đặt biến APP_URL khi đổi tên miền hoặc thử với máy chủ khác. */
export const appUrl = new URL(process.env.APP_URL || DEFAULT_APP_URL).origin;
