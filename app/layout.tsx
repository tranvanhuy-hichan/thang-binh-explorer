import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollFX from "@/components/ScrollFX";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/be-vietnam-pro/vietnamese-800.css";
import "@fontsource-variable/caveat/wght.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./travel.css";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Thăng Bình Explorer",
  description: "Bản đồ du lịch, ẩm thực và di sản Thăng Bình, Đà Nẵng.",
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
            __html:
              "document.documentElement.classList.add('fx');",
          }}
        />
      </head>
      <body>
        <ScrollFX />
        <Suspense>
          <Navbar />
        </Suspense>
        {children}
        <Suspense>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
