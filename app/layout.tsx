import type { Metadata } from "next";
import { Projection } from "./_components/Projection";
import StructuredData from "./_components/StructuredData";
import { WorldProvider } from "./_components/World";
import "./globals.css";

const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://nineuu.xyz");
const SITE_ORIGIN = SITE_URL.origin;
const SITE_HOME = `${SITE_ORIGIN}/`;

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: "nineu — Ideas in Motion", template: "%s · nineu" },
  description: "nineu 的个人网站：关于我、项目作品、技术笔记与联系方式。",
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: [
      { url: "/cat-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon.svg?v=cat", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: "/cat-32.png",
    apple: "/apple-touch-icon.png?v=cat",
  },
  openGraph: {
    title: "nineu — Ideas in Motion",
    description: "探索 nineu 的项目、笔记与个人轨迹。",
    url: "/",
    siteName: "nineu",
    type: "website",
    locale: "zh_CN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "nineu 个人网站" }],
  },
  twitter: {
    title: "nineu — 第九格放映室",
    description: "看看 nineu 的作品、笔记与作者批注。",
    card: "summary_large_image",
    images: ["/og.png"],
  },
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
        <link
          rel="preload"
          href="/fonts/zpix.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <StructuredData data={siteStructuredData} />
        <WorldProvider>
          <Projection>{children}</Projection>
        </WorldProvider>
      </body>
    </html>
  );
}
