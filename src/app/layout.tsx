import "./globals.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { MainLayout } from "@/components/layout/Main/MainLayout";
import { CosmeticBootstrap } from "@/components/layout/Main/CosmeticBootstrap";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

// Fuentes propias (sin peticiones externas, con precarga):
//  - Rajdhani: títulos, botones y etiquetas (aire de interfaz de videojuego)
//  - Orbitron: logotipo y cifras
//  - Instrument Sans: texto corrido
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "NEXORA Platform",
  title: {
    default: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    template: "%s | NEXORA Platform",
  },
  description:
    "NEXORA Platform és una plataforma de videojocs gratuïts en línia creada a Mataró. Juga des del navegador i descobreix jocs inspirats en la cultura popular catalana.",
  keywords: ["NEXORA", "Nexora Platform", "videojocs gratuïts", "jocs en línia", "jocs de navegador", "videojocs de Mataró", "Santes Tiles", "Les Santes"],
  authors: [{ name: "Nexora" }],
  creator: "Nexora",
  openGraph: {
    title: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    description: "Descobreix NEXORA Platform: jocs gratuïts per jugar des del navegador, creats a Mataró i inspirats en la cultura catalana.",
    type: "website",
    locale: "ca_ES",
    siteName: SITE_NAME,
    url: "/",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NEXORA, videojocs gratuïts en línia creats a Mataró" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
    description: "Descobreix NEXORA Platform: jocs gratuïts per jugar des del navegador, creats a Mataró i inspirats en la cultura catalana.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#06060b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ca" className={`${display.variable} ${tech.variable} ${body.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: SITE_NAME,
                  alternateName: ["Nexora Platform", "Nexora"],
                  description: "Plataforma de videojocs gratuïts en línia creada a Mataró.",
                  inLanguage: "ca-ES",
                  publisher: { "@id": `${SITE_URL}/#organization` },
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: SITE_NAME,
                  alternateName: ["Nexora Platform", "Nexora"],
                  url: SITE_URL,
                  description: "Projecte independent de videojocs creats a Mataró.",
                  logo: `${SITE_URL}/nexora-logo.svg`,
                  foundingLocation: { "@type": "Place", name: "Mataró, Catalunya, Espanya" },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
        {/* sin JavaScript no hay quien retire la pantalla de carga */}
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
