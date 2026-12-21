import type { NextConfig } from "next";
import mediaAssets from "./lib/media-assets.json";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  // Giữ bản trang đã xem trong bộ nhớ trình duyệt để vuốt/nhấn quay lại hiện ngay, không qua skeleton.
  experimental: { staleTimes: { dynamic: 300, static: 300 } },
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/*/image/upload/**" }],
  },
  async redirects() {
    return Object.entries(mediaAssets).map(([source, destination]) => ({ source, destination, permanent: true }));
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
