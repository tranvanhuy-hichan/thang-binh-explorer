import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Navbar from "@/shared/layout/Navbar";
import Footer from "@/shared/layout/Footer";
import ScrollFX from "@/shared/layout/ScrollFX";
import PwaManager from "@/shared/layout/PwaManager";
import FloatingCta from "@/shared/layout/FloatingCta";
import BottomBar from "@/shared/layout/BottomBar";
import SplashGate from "@/shared/layout/SplashGate";
import TrackView from "@/shared/layout/TrackView";
import NavPending from "@/shared/layout/NavPending";
import PageMotion from "@/shared/layout/PageMotion";
import AutoGrow from "@/shared/layout/AutoGrow";
import { LocaleProvider } from "@/shared/i18n/client";
import { getLocale, getT } from "@/shared/i18n/server";

const splashCss = `#splash{position:fixed;inset:0;z-index:99999;display:none;flex-direction:column;align-items:center;justify-content:center;gap:20px;background:radial-gradient(ellipse at 50% 40%,#c0241c 0%,#8f1313 45%,#4d0c0c 100%);color:#fff;transition:opacity .5s ease,visibility .5s}html.standalone #splash{display:flex}#splash.done{opacity:0;visibility:hidden;pointer-events:none}.sp-logo{position:relative;width:132px;height:132px;display:grid;place-items:center}.sp-logo img{width:104px;height:104px;border-radius:50%;box-shadow:0 14px 40px -8px #000a}.sp-ring{position:absolute;inset:0;border-radius:50%;border:3px solid rgba(255,255,255,.16);border-top-color:#f2b84b;animation:sp-spin 1s linear infinite}.sp-name{font:800 26px/1.1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:-.02em;text-align:center}.sp-name i{font-style:normal;font-weight:500;color:#bcd7c8}.sp-sub{font:600 12px/1 system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#9fc4b1;margin-top:-8px}@keyframes sp-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.sp-ring{animation-duration:2.6s}}`;
const splashJs = `(function(){var d=document.documentElement;d.classList.add("fx");var seen=0;try{seen=sessionStorage.getItem("tb-splash");sessionStorage.setItem("tb-splash","1")}catch(e){}if(/[?&]splash=1/.test(location.search)||(!seen&&(navigator.standalone||matchMedia("(display-mode: standalone)").matches)))d.classList.add("standalone");setTimeout(function(){var s=document.getElementById("splash");if(s)s.classList.add("done")},7000)})();`;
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
import "./tet.css";
import { SITE_URL } from "@/shared/lib/site-url";
import TetDecor from "@/shared/layout/TetDecor";
import NoZoom from "@/shared/layout/NoZoom";
import { getSite } from "@/shared/content/content.model";
import { SiteProvider } from "@/shared/content/site-context";

/** Trợ lý AI gọi được từ mọi trang, mô hình miễn phí trả lời chậm. */
export const maxDuration = 60;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#7d1414",
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    metadataBase: new URL(SITE_URL),
    // Xác minh quyền sở hữu trang với Google Search Console; gỡ đi là mất xác minh.
    verification: { google: "l6RmeKIJuxIYnc2CvVVYRUi5uIv3Bjy5A0CzGzUjRCQ" },
    title: t("Thăng Bình Quê Tôi"),
    description: t("Bản đồ du lịch, ẩm thực và di sản Thăng Bình, Đà Nẵng."),
    applicationName: "Thăng Bình Quê Tôi",
    openGraph: { siteName: "Thăng Bình Quê Tôi", type: "website" },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Thăng Bình",
      startupImage: [
        {
          url: "/splash/ios-1170x2532.png",
          media:
            "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1179x2556.png",
          media:
            "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1284x2778.png",
          media:
            "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1290x2796.png",
          media:
            "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1125x2436.png",
          media:
            "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-828x1792.png",
          media:
            "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1242x2688.png",
          media:
            "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-750x1334.png",
          media:
            "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        },
        {
          url: "/splash/ios-1242x2208.png",
          media:
            "(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        },
      ],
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
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [t, locale, site] = await Promise.all([getT(), getLocale(), getSite()]);
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: splashCss }} />
        <script dangerouslySetInnerHTML={{ __html: splashJs }} />
        <link rel="preload" as="image" href="/icons/splash-logo.png" />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <SiteProvider site={site}>
            <div id="splash" aria-hidden="true">
              <div className="sp-logo">
                <img src="/icons/splash-logo.png" alt="" width={104} height={104} />
                <span className="sp-ring" />
              </div>
              <div className="sp-name">
                Thăng Bình <i>Quê Tôi</i>
              </div>
              <div className="sp-sub">{t("Cẩm nang địa phương")}</div>
            </div>
            <SplashGate />
            <TetDecor />
            <NoZoom />
            <PwaManager />
            <ScrollFX />
            <Suspense>
              <Navbar />
            </Suspense>
            {children}
            <Suspense>
              <NavPending />
            </Suspense>
            <Suspense>
              <Footer />
            </Suspense>
            <Suspense>
              <FloatingCta />
            </Suspense>
            <Suspense>
              <BottomBar />
            </Suspense>
            <TrackView />
            <PageMotion />
            <AutoGrow />
          </SiteProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
