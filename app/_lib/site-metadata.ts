import type { Metadata } from "next";

const SOCIAL_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "nineu 个人网站",
} as const;

type PageMetadataOptions = {
  title: string;
  description: string;
  socialDescription: string;
  path: `/${string}`;
  kind?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

export function createPageMetadata({
  title,
  description,
  socialDescription,
  path,
  kind = "website",
  publishedTime,
  modifiedTime,
}: PageMetadataOptions): Metadata {
  const socialTitle = `${title} · nineu`;
  const openGraph: Metadata["openGraph"] =
    kind === "article"
      ? {
          title: socialTitle,
          description: socialDescription,
          url: path,
          siteName: "nineu",
          locale: "zh_CN",
          images: [SOCIAL_IMAGE],
          type: "article",
          publishedTime,
          modifiedTime,
          authors: ["/"],
        }
      : {
          title: socialTitle,
          description: socialDescription,
          url: path,
          siteName: "nineu",
          locale: "zh_CN",
          images: [SOCIAL_IMAGE],
          type: "website",
        };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [SOCIAL_IMAGE.url],
    },
  };
}
