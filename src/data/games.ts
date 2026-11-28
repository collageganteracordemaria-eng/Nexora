import type { Game } from "@/types/GameTiles";

export const GAMES: Game[] = [
  {
    id: "3",
    slug: "santes-tiles",
    title: "Santes Tiles",
    description:
      "Ritme a 4 carrils: prem la tecla just quan la nota arribi a la zona d'impacte. Amb la música i les imatges de les Santes de Mataró.",
    category: "Ritme",
    icon: "",
    cover: "/games/covers/santes-tiles.png",
    accent: "pink",
    rating: 4.8,
    players: "1",
    featured: true,
    tags: ["Ritme", "Música", "Arcade"],
  },
  {
    id: "4",
    slug: "gegants-runner",
    comingSoon: true,
    title: "Gegants Runner",
    description:
      "Corre pels carrils de Mataró amb un gegant, una geganta, el drac o l'àliga. Salta barreres, llisca sota les pancartes, esquiva les carrosses i recull caramels.",
    category: "Arcade",
    icon: "",
    cover: "/games/covers/gegants-runner.png",
    accent: "amber",
    players: "1",
    tags: ["Un jugador", "Arcade", "Runner"],
  },
  {
    id: "5",
    slug: "gegants-bros",
    comingSoon: true,
    title: "Gegants Bros",
    description:
      "Plataformes de tota la vida amb els gegants de Mataró: salta pels carrers, trepitja capgrossos i diables, pica els blocs «?» i arriba a la basílica. Juga amb el gegant, la geganta, el drac, la momerota o l'àliga que hagis muntat al perfil.",
    category: "Plataformes",
    icon: "",
    cover: "/games/covers/gegants-bros.png",
    accent: "lime",
    players: "1",
    tags: ["Un jugador", "Plataformes", "Clàssic"],
  },
  {
    id: "2",
    slug: "coming-soon",
    title: "Pròximament",
    description: "El teu proper joc anirà aquí. Estem preparant alguna cosa nova.",
    category: "Nou",
    icon: "",
    accent: "violet",
    tags: ["Pròximament"],
  },
];

export function getGameBySlug(slug: string) {
  return GAMES.find((game) => game.slug === slug);
}

export function getFeaturedGame() {
  return GAMES.find((game) => game.featured) ?? GAMES[0];
}

export function getRelatedGames(slug: string, limit = 2) {
  return GAMES.filter((game) => game.slug !== slug).slice(0, limit);
}

/** Color de acento de cada juego (clases Tailwind completas, para que el compilador las vea). */
export const ACCENT: Record<NonNullable<Game["accent"]>, { text: string; tag: string; ring: string; glow: string; rgb: string }> = {
  violet: { text: "text-neon-violet", tag: "tag-violet", ring: "hover:border-neon-violet/70", glow: "hover:shadow-glow", rgb: "255 46 64" },
  cyan: { text: "text-neon-cyan", tag: "tag-cyan", ring: "hover:border-neon-cyan/70", glow: "hover:shadow-glow-cyan", rgb: "226 178 82" },
  pink: { text: "text-neon-pink", tag: "tag-pink", ring: "hover:border-neon-pink/70", glow: "hover:shadow-glow-pink", rgb: "255 112 138" },
  lime: { text: "text-neon-lime", tag: "tag-lime", ring: "hover:border-neon-lime/70", glow: "hover:shadow-glow", rgb: "120 200 140" },
  amber: { text: "text-neon-amber", tag: "tag-amber", ring: "hover:border-neon-amber/70", glow: "hover:shadow-glow", rgb: "241 187 54" },
};
