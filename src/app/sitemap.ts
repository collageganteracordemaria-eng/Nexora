import type { MetadataRoute } from "next";
import { GAMES } from "@/data/games";

const siteUrl = "https://nexoraplatform-alpha.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = [
    "",
    "/games",
    "/about",
    "/studio",
    "/news",
    "/team",
    "/support",
    "/contact",
    "/privacy",
    "/terms",
  ];
  const playableGames = GAMES.filter((game) => !game.comingSoon && game.slug !== "coming-soon").map(
    (game) => `/games/${game.slug}`,
  );

  return [...publicPages, ...playableGames].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
}
