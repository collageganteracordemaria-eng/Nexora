
import "./globals.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { MainLayout } from "@/components/layout/Main/MainLayout";
import { CosmeticBootstrap } from "@/components/layout/Main/CosmeticBootstrap";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

// Fuentes propias
const display = localFont({
  src: [
    { path: "./fonts/rajdhani-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/rajdhani-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

const tech = localFont({
  src: [
    { path: "./fonts/orbitron-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/orbitron-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-tech",
  display: "swap",
});

const body = localFont({
  src: "./fonts/instrument-sans.woff2",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});

const description =
  "NEXORA és una plataforma de videojocs gratuïts en línia creada a Mataró. Juga des del navegador i descobreix jocs inspirats en la cultura popular catalana.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  applicationName: "NEXORA Platform",

  title: {
    default: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    template: "%s | NEXORA Platform",
  },

  description,

  keywords: [
    "NEXORA",
    "NEXORA Platform",
    "Nexora videojuegos",
    "videojocs gratuïts",
    "jocs en línia",
    "jocs de navegador",
    "videojocs de Mataró",
    "Santes Tiles",
    "Les Santes",
  ],

  authors: [{ name: "NEXORA" }],
  creator: "NEXORA",
  publisher: "NEXORA",

  // Iconos de la marca para Google y dispositivos.
  // Google pide un favicon cuadrado, múltiplo de 48px, y rastreable.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    description:
      "Descobreix NEXORA Platform: jocs gratuïts per jugar des del navegador, creats a Mataró i inspirats en la cultura catalana.",
    type: "website",
    locale: "ca_ES",
    siteName: SITE_NAME,
    url: "/",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "NEXORA, videojocs gratuïts en línia creats a Mataró",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    description,
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#06060b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "NEXORA Platform",
      alternateName: "NEXORA",
      description,
      inLanguage: "ca-ES",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "NEXORA",
      alternateName: "NEXORA Platform",
      url: SITE_URL,
      description:
        "Projecte independent de videojocs creats a Mataró.",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
        width: 512,
        height: 512,
      },
      image: `${SITE_URL}/icon.png`,
      // Añade aquí tus perfiles oficiales (Instagram, etc.) para reforzar la marca:
      // sameAs: ["https://www.instagram.com/TU_USUARIO"],
      foundingLocation: {
        "@type": "Place",
        name: "Mataró, Catalunya, Espanya",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ca"
      className={`${display.variable} ${tech.variable} ${body.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />

        <noscript>
          <style>{".splash{display:none!important}"}</style>
        </noscript>

        <LanguageProvider>
          <AuthProvider>
            <CosmeticBootstrap />
            <MainLayout>{children}</MainLayout>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
