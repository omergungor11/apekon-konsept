import type { Metadata, Viewport } from "next";
// The original stylesheet, verbatim and in its original order (see docs/SPEC.md §3). Order matters.
import "./globals.css";
import "@/styles/original/02-frame-header.css";
import "@/styles/original/03-sheets-cookie.css";
import "@/styles/original/04-hero-frame-tools.css";
import "@/styles/original/05-footer-canvas-legal.css";
import "@/styles/original/06-sections-services.css";
import "@/styles/original/07-surfaces-menu.css";
import "@/styles/original/08-products.css";
import "@/styles/original/09-founder.css";
import "@/styles/original/10-about-industries.css";
import "@/styles/original/11-nav-tail.css";
// Per-unit additions (ideally empty), after the original so they can override it.
import "@/styles/units/gl-scene.css";
import "@/styles/units/gl-surfaces.css";
import "@/styles/units/visuals.css";
import "@/styles/units/loader-intro.css";
import "@/styles/units/cursor-say.css";
import "@/styles/units/player-tools.css";
import "@/styles/units/header-frame.css";
import "@/styles/units/scroll-nav.css";
import "@/styles/units/sections.css";
import LoadingScreen from "@/components/chrome/LoadingScreen";
import AwwwardsBadge from "@/components/chrome/AwwwardsBadge";
import Header from "@/components/chrome/Header";
import FrameBottom from "@/components/chrome/FrameBottom";
import RuntimeProvider from "@/components/RuntimeProvider";

export const metadata: Metadata = {
  title: "Apekon | Digital Product Strategy & Engineering",
  description:
    "We turn ambitious ideas into digital products. From AI to product visualization, we bring strategy, engineering and research together to move businesses forward.",
  manifest: "/manifest.json",
  // A concept recreation: keep it out of search engines so it never competes with the original.
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-196.png", type: "image/png", sizes: "196x196" },
    ],
    apple: "/icons/apple-icon-180.png",
  },
  appleWebApp: { capable: true, title: "Apekon", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121212",
};

// Runs before first paint, as on the original: the narrow layout's menu mode, and the consent defaults the
// cookie banner (src/runtime/chrome/cookieConsent.ts) expects. Google Tag Manager itself is not loaded.
const HEAD_SCRIPT = `
if (window.matchMedia('(max-width: 1023px)').matches) document.documentElement.classList.add('menu-mode');
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
(function () {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('consentMode.v2')); } catch (e) { }
  gtag('consent', 'default', saved || {
    'functionality_storage': 'denied', 'security_storage': 'denied', 'ad_storage': 'denied', 'ad_user_data': 'denied',
    'ad_personalization': 'denied', 'analytics_storage': 'denied', 'personalization_storage': 'denied', 'wait_for_update': 500
  });
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        <link rel="preload" href="/icons/emblem_white.svg" as="image" type="image/svg+xml" />
        <link rel="preload" href="/fonts/MontserratZ-Regular-BdN--jWN.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      {/* Shared shell: owned by nobody. The runtime adds/removes classes and children on these nodes
          (body.loading, the loading screen, .frame__player, .page-tools, ...), so nothing here may re-render. */}
      <body className="loading" data-barba="wrapper" suppressHydrationWarning>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <LoadingScreen />
        <div className="canvas-container" id="canvas-container">
          <canvas className="webgl"></canvas>
        </div>
        <AwwwardsBadge />
        <div className="frame">
          <Header />
          <FrameBottom />
        </div>
        <div className="page-wrapper">{children}</div>
        <RuntimeProvider />
      </body>
    </html>
  );
}
