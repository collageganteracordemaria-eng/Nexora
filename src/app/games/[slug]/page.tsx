import type { Metadata } from "next";
import { GAMES, getGameBySlug } from "@/data/games";
import { GameView } from "@/views/game/GameView";
import { createPageMetadata } from "@/lib/seo";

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
    return { title: "Joc no trobat", robots: { index: false, follow: true } };
  }

  return createPageMetadata({
    title: game.title,
    description: game.description,
    pathname: `/games/${slug}`,
    index: !game.comingSoon && game.slug !== "coming-soon",
  });
}

export default async function GameDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <GameView slug={slug} />;
}
