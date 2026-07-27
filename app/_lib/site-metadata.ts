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
};

export function createPageMetadata({
  title,
  description,
  socialDescription,
  path,
}: PageMetadataOptions): Metadata {
  const socialTitle = `${title} · nineu`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url: path,
      siteName: "nineu",
      type: "website",
      locale: "zh_CN",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [SOCIAL_IMAGE.url],
    },
  };
}
