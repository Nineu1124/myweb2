import type { Metadata } from "next";
import AccessTransitionProvider from "./_components/AccessTransitionProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "nineu — 想把想法变成现实", template: "%s · nineu" },
  description: "nineu 的个人网站：关于我、项目作品、技术笔记与联系方式。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "nineu — 想把想法变成现实",
    description: "探索 nineu 的项目、笔记与个人轨迹。",
    type: "website",
    locale: "zh_CN",
    images: [{ url: "/og.png", width: 1734, height: 907, alt: "nineu 个人网站" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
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
          href="/fonts/zpix.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link rel="preload" href="/hero-nineu-pixel.webp" as="image" type="image/webp" />
      </head>
      <body><AccessTransitionProvider>{children}</AccessTransitionProvider></body>
    </html>
  );
}
