import type { NextConfig } from "next";

// Los medios del juego (audio, vídeo, imágenes, fuentes) no cambian entre visitas:
// con caché larga, la segunda carga es instantánea.
const longCache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      { source: "/games/:path*", headers: longCache },
      { source: "/fonts/:path*", headers: longCache },
    ];
  },
};

export default nextConfig;
