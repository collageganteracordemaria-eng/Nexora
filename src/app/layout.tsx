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
  metadataBase: new URL("https://nexora.example.com"),
  title: {
    default: "NEXORA — Plataforma de videojocs",
    template: "%s · NEXORA",
  },
  description:
    "NEXORA és la plataforma de videojocs de Mataró: Santes Tiles, Gegants Runner i més. Juga gratis, guarda els teus rècords i puja al rànquing.",
  keywords: ["juegos online", "arcade", "Santes Tiles", "Gegants Runner", "Mataró", "nexora"],
  authors: [{ name: "Nexora" }],
  creator: "Nexora",
  openGraph: {
    title: "NEXORA — Plataforma de videojocs",
    description: "Jocs fets a Mataró: ritme, gegants i molta festa. Gratis, sense instal·lar res.",
    type: "website",
    locale: "es_ES",
    siteName: "NEXORA",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXORA — Plataforma de videojocs",
    description: "Jocs fets a Mataró: ritme, gegants i molta festa.",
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
