import type { Metadata } from "next";
import AccessTransitionProvider from "./_components/AccessTransitionProvider";
import StructuredData from "./_components/StructuredData";
import "./globals.css";

const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://nineuu.xyz");
const SITE_ORIGIN = SITE_URL.origin;
const SITE_HOME = `${SITE_ORIGIN}/`;

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: "nineu — 想把想法变成现实", template: "%s · nineu" },
  description: "nineu 的个人网站：关于我、项目作品、技术笔记与联系方式。",
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "nineu — 想把想法变成现实",
    description: "探索 nineu 的项目、笔记与个人轨迹。",
    url: "/",
    siteName: "nineu",
    type: "website",
    locale: "zh_CN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "nineu 个人网站" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_HOME}#website`,
      url: SITE_HOME,
      name: "nineu",
      description: "nineu 的个人网站：关于我、项目作品、技术笔记与联系方式。",
      inLanguage: "zh-CN",
      creator: { "@id": `${SITE_HOME}#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_HOME}#person`,
      name: "nineu",
      url: SITE_HOME,
      sameAs: ["https://github.com/Nineu1124"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        {/* The font is the one resource every route renders, so its preload
            belongs here. Page LCP images do NOT: the home hero used to be
            preloaded from this file, which shipped 242KB of never-rendered
            image to every inner page a visitor landed on directly. Each page
            now declares its own (home in page.tsx, sections via React's
            auto-preload for fetchPriority="high" images). */}
        <link
          rel="preload"
          href="/fonts/zpix.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <noscript>
          <style>{`.boot-sequence{display:none}`}</style>
        </noscript>
      </head>
      <body>
        <StructuredData data={siteStructuredData} />
        <AccessTransitionProvider>{children}</AccessTransitionProvider>
      </body>
    </html>
  );
}
