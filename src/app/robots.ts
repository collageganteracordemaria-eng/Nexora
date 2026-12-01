import type { MetadataRoute } from "next";

const siteUrl = "https://nexoraplatform-alpha.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
