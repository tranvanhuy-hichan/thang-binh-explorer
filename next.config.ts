import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Giữ bản trang đã xem trong bộ nhớ trình duyệt để vuốt/nhấn quay lại hiện ngay, không qua skeleton.
  // routerBFCache giữ nguyên DOM của vài trang vừa xem (ẩn đi), nên quay lại không phải dựng lại trang hay nạp lại ảnh.
  experimental: { staleTimes: { dynamic: 300, static: 300 }, routerBFCache: true },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/*/image/upload/**" }],
  },
  // Trang cơ quan và lịch cúp điện giờ là tab trong Tiện ích.
  async redirects() {
    return [{ source: "/co-quan", destination: "/tien-ich?tab=co-quan", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
};

export default config;
