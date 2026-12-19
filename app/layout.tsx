import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollFX from "@/components/ScrollFX";
import PwaManager from "@/components/PwaManager";
import FloatingCta from "@/components/FloatingCta";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/be-vietnam-pro/vietnamese-800.css";
import "@fontsource-variable/caveat/wght.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./travel.css";
import "./theme.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#082f21",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Thăng Bình Quê Tôi",
  description: "Bản đồ du lịch, ẩm thực và di sản Thăng Bình, Đà Nẵng.",
  applicationName: "Thăng Bình Quê Tôi",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Thăng Bình",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('fx');",
          }}
        />
      </head>
      <body>
        <PwaManager />
        <ScrollFX />
        <Suspense>
          <Navbar />
        </Suspense>
        {children}
        <Suspense>
          <Footer />
        </Suspense>
        <Suspense>
          <FloatingCta />
        </Suspense>
      </body>
    </html>
  );
}
