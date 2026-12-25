import type { CapacitorConfig } from "@capacitor/cli";
import { appUrl } from "./app-url.mjs";

const config: CapacitorConfig = {
  appId: "vn.thangbinh.quetoi",
  appName: "Thăng Bình",
  webDir: "www",
  backgroundColor: "#082f21",
  // Web chạy phía máy chủ (Next.js + PostgreSQL) nên ứng dụng mở thẳng bản đang chạy.
  server: {
    url: appUrl,
    cleartext: appUrl.startsWith("http://"),
    errorPath: "offline.html",
  },
  plugins: {
    // Thanh trạng thái chữ trắng trên nền xanh đậm; web tự chừa chỗ bằng env(safe-area-inset-*).
    SystemBars: { style: "DARK", insetsHandling: "native", initialViewportFitValueHint: "cover" },
  },
};

export default config;
