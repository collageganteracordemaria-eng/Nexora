import type { Metadata } from "next";
import { GamesView } from "@/views/games/GamesView";

export const metadata: Metadata = {
  title: "Juegos",
  description:
    "Explora el catálogo completo de juegos disponibles a NEXORA: puzzles, arcade, acción y mucho más.",
};

export default function GamesPage() {
  return <GamesView />;
}