
import type { Metadata } from "next";

export const SITE_URL = "https://nexoraplatform-alpha.vercel.app";
export const SITE_NAME = "NEXORA";
export const SITE_ALTERNATE_NAME = "NEXORA Platform";

export const SOCIAL_IMAGE = "/opengraph-image";

const DEFAULT_DESCRIPTION =
  "NEXORA Platform és una plataforma independent de videojocs gratuïts en línia creada a Mataró. Descobreix jocs originals i juga directament des del navegador.";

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
  return {
    title: absoluteTitle
      ? { absolute: title }
      : title,

    description,

    alternates: {
      canonical: pathname,
    },

    openGraph: {
      type: "website",
      locale: "ca_ES",
      siteName: SITE_NAME,
      title: absoluteTitle
        ? title
        : `${title} | NEXORA Platform`,
      description,
      url: pathname,
      images: [
        {
          url: SOCIAL_IMAGE,
          width: 1200,
          height: 630,
          alt: "NEXORA Platform, videojocs gratuïts en línia",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: absoluteTitle
        ? title
        : `${title} | NEXORA Platform`,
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
