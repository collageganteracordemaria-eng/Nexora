"use client";

import Link from "next/link";
import { GameCard } from "@/components/ui/GameCard";
import { GameStage } from "@/components/games/shared/GameStage";
import { GameBar, GameInfo, RelatedTitle, SongList } from "@/components/game/GameSections";
import { getGameBySlug, getRelatedGames } from "@/data/games";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

export function GameView({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const game = getGameBySlug(slug);
  const related = game ? getRelatedGames(slug) : [];

  if (!game) {
    return (
      <section className="mx-auto max-w-[1500px] px-5 py-28 text-center sm:px-8">
        <p className="display text-[clamp(6rem,20vw,15rem)] leading-none text-transparent [-webkit-text-stroke:3px_rgb(var(--violet))]">404</p>
        <h1 className="display mt-2 text-5xl">{t("game.notFound.title")}</h1>
        <p className="mt-3 text-dim">{t("game.notFound.text")}</p>
        <Link href={ROUTES.games} className="btn btn-primary mt-8">{t("game.notFound.cta")}</Link>
      </section>
    );
  }

  return (
    <div>
      <GameBar game={game} />
      <section className="mx-auto max-w-[1500px] px-5 py-6 sm:px-8">
        <GameStage slug={game.slug} title={game.title} />
      </section>
      <GameInfo game={game} />
      {game.slug === "santes-tiles" && <SongList />}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 pb-16 pt-16 sm:px-8">
          <RelatedTitle />
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}