import type { Metadata, Viewport } from "next";
import { getAtlasSiteBaseUrl } from "./anime/work-seo";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(getAtlasSiteBaseUrl()),
  title: {
    default: "动漫志 · Anime Atlas",
    template: "%s · Anime Atlas",
  },
  description:
    "An interactive chronology of Japanese animation & manga (1917–2026) and real-world anime pilgrimage atlas across Japan. Trilingual (中文 / 日本語 / English).",
  openGraph: {
    title: "动漫志 · Anime Atlas",
    description:
      "Explore 100+ years of Japanese anime & manga history, multi-platform ratings, 549 real-world locations, 30 themed routes and 10 title-based itineraries across Japan.",
    type: "website",
  },
};

const initScript = `
(function() {
  try {
    var theme = localStorage.getItem('anime-atlas-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (theme === 'dark' || (!theme && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    var p = window.location.pathname || '';
    var segs = p.split('/');
    var pathLang = (segs[1] === 'anime' && (segs[2] === 'zh' || segs[2] === 'ja' || segs[2] === 'en')) ? segs[2] : null;
    var params = new URLSearchParams(window.location.search);
    var qLang = params.get('lang');
    var saved = localStorage.getItem('anime-atlas-locale');
    var lang = pathLang
      ? pathLang
      : (qLang === 'zh' || qLang === 'ja' || qLang === 'en')
        ? qLang
        : (saved === 'zh' || saved === 'ja' || saved === 'en')
          ? saved
          : ((navigator.language || '').toLowerCase().indexOf('ja') === 0
              ? 'ja'
              : (navigator.language || '').toLowerCase().indexOf('zh') === 0
                ? 'zh'
                : 'en');
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <script defer src="https://cloud.umami.is/script.js" data-website-id="2e9c76e9-6be2-4d46-89af-5c2e4ecabba1" />
      </head>
      <body>
        <main className="atlas-root">{children}</main>
      </body>
    </html>
  );
}
