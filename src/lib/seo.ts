import type { Metadata } from "next";

import { SITE_URL } from "@/lib/site";

/** Shared SEO and social-card values for every public page. */
export const SITE_NAME = "SayThi";

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "SayThi — Check your speaking level free now",
} as const;

interface PageSeoInput {
  /** Tab title. The root layout adds " | SayThi" unless absoluteTitle is set. */
  title: string;
  /** Set true when the title already contains the site name. */
  absoluteTitle?: boolean;
  description: string;
  /** Path on this site, for example "/test". */
  path: string;
  /** Title for social cards when it differs from the tab title. */
  socialTitle?: string;
  /** Main language of the page metadata. */
  locale?: "vi_VN" | "en_US";
  type?: "website" | "article";
  noIndex?: boolean;
  /** ISO date for article pages. */
  updated?: string;
}

function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Builds title, description, canonical, Open Graph and Twitter card tags. */
export function buildPageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  socialTitle,
  locale = "en_US",
  type = "website",
  noIndex = false,
  updated,
}: PageSeoInput): Metadata {
  const url = absoluteUrl(path);
  const cardTitle = socialTitle ?? `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      siteName: SITE_NAME,
      url,
      title: cardTitle,
      description,
      locale,
      alternateLocale: locale === "vi_VN" ? ["en_US"] : ["vi_VN"],
      images: [OG_IMAGE],
      ...(type === "article" && updated
        ? { publishedTime: updated, modifiedTime: updated }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: cardTitle,
      description,
      images: [OG_IMAGE],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

/** Default Open Graph and Twitter tags used by the root layouts. */
export const DEFAULT_SOCIAL_METADATA: Pick<Metadata, "openGraph" | "twitter"> = {
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: `${SITE_URL}/`,
    title: "SayThi — Check your speaking level free now",
    description:
      "Take a free IELTS-style speaking mock test. Answer by voice or typing, get an estimated band on four criteria and clear tips to improve.",
    locale: "en_US",
    alternateLocale: ["vi_VN"],
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "SayThi — Check your speaking level free now",
    description:
      "Take a free IELTS-style speaking mock test. Answer by voice or typing, get an estimated band on four criteria and clear tips to improve.",
    images: [OG_IMAGE],
  },
};

export const DEFAULT_VI_SOCIAL_METADATA: Pick<Metadata, "openGraph" | "twitter"> = {
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: `${SITE_URL}/guides`,
    title: "SayThi — Hướng dẫn luyện thi IELTS Speaking",
    description:
      "Hướng dẫn tiếng Việt cho IELTS Speaking: cấu trúc từng phần, cách trả lời, lỗi phát âm và chủ đề luyện tập.",
    locale: "vi_VN",
    alternateLocale: ["en_US"],
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "SayThi — Hướng dẫn luyện thi IELTS Speaking",
    description:
      "Hướng dẫn tiếng Việt cho IELTS Speaking: cấu trúc từng phần, cách trả lời, lỗi phát âm và chủ đề luyện tập.",
    images: [OG_IMAGE],
  },
};
