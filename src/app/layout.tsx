import "./globals.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { MainLayout } from "@/components/layout/Main/MainLayout";
import { CosmeticBootstrap } from "@/components/layout/Main/CosmeticBootstrap";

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
  metadataBase: new URL("https://nexoraplatform-alpha.vercel.app"),
  title: {
    default: "NEXORA | Jocs en línia gratuïts de Mataró",
    template: "%s · NEXORA",
  },
  description:
    "Descobreix NEXORA, una plataforma de videojocs en línia de Mataró: Santes Tiles, jocs d'arcade i reptes gratuïts per jugar des del navegador.",
  keywords: ["Nexora", "juegos online gratis", "jocs en línia gratuïts", "videojocs arcade", "Santes Tiles", "Mataró"],
  authors: [{ name: "Nexora" }],
  creator: "Nexora",
  openGraph: {
    title: "NEXORA | Jocs en línia gratuïts de Mataró",
    description: "Juga gratis des del navegador a Santes Tiles i descobreix els videojocs de NEXORA, creats a Mataró.",
    type: "website",
    locale: "es_ES",
    siteName: "NEXORA",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXORA | Jocs en línia gratuïts de Mataró",
    description: "Juga gratis des del navegador a Santes Tiles i descobreix els videojocs de NEXORA, creats a Mataró.",
  },
  robots: { index: true, follow: true },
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
