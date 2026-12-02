import type { MetadataRoute } from "next";
import { GAMES } from "@/data/games";

const siteUrl = "https://nexoraplatform-alpha.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const publicPages = [
    "",
    "/games",
    "/leaderboard",
    "/about",
    "/about-me",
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
    url: path ? `${siteUrl}${path}` : `${siteUrl}/`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/games") ? 0.8 : 0.5,
  }));
}
