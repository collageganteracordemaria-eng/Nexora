
import type { Metadata } from "next";

export const SITE_URL = "https://nexoraplatform-alpha.vercel.app";
export const SITE_NAME = "NEXORA";
export const SITE_ALTERNATE_NAME = "NEXORA Platform";

export const SOCIAL_IMAGE = "/opengraph-image";

type PageMetadataInput = {
  title: string;
  description: string;
  pathname: string;
  absoluteTitle?: boolean;
  index?: boolean;
};

export function createPageMetadata({
  title,
  description,
  pathname,
  absoluteTitle = false,
  index = true,
}: PageMetadataInput): Metadata {
  const displayTitle = absoluteTitle
    ? title
    : `${title} | ${SITE_ALTERNATE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,

    description,

    alternates: {
      canonical: pathname,
    },

    openGraph: {
      type: "website",
      locale: "ca_ES",
      siteName: SITE_NAME,
      title: displayTitle,
      description,
      url: pathname,
      images: [
        {
          url: SOCIAL_IMAGE,
          width: 1200,
          height: 630,
          alt: "NEXORA, videojocs gratuïts en línia creats a Mataró",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description,
      images: [SOCIAL_IMAGE],
    },

    robots: {
      index,
      follow: true,
      googleBot: {
        index,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}
