import type { Metadata } from "next";
import { GAMES, getGameBySlug } from "@/data/games";
import { GameView } from "@/views/game/GameView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return GAMES.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);

  if (!game) {
    return { title: "Juego no encontrado" };
  }

  return {
    title: game.title,
    description: game.description,
    openGraph: {
      title: `${game.title} · NEXORA`,
      description: game.description,
    },
  };
}

export default async function GameDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <GameView slug={slug} />;
}