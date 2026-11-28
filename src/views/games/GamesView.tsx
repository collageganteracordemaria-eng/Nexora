"use client";

import { useMemo, useState } from "react";
import { GameCard } from "@/components/ui/GameCard";
import { GAMES } from "@/data/games";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";

const ALL = "__all__";

export function GamesView() {
  const { t, tr } = useLanguage();
  const [category, setCategory] = useState<string>(ALL);
  const categories = useMemo(() => [ALL, ...Array.from(new Set(GAMES.map((game) => game.category)))], []);
  const visible = useMemo(() => (category === ALL ? GAMES : GAMES.filter((game) => game.category === category)), [category]);

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/games/covers/santes-tiles.webp" alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-void to-transparent" />
        </div>
        <div className="mx-auto max-w-[1500px] px-5 pb-14 pt-14 sm:px-8">
          <p className="kicker">{t("games.kicker")}</p>
          <h1 className="display mt-3 text-[clamp(3.8rem,11vw,9rem)]">{rich(t("games.title"), (s, k) => <span key={k} className="text-grad">{s}</span>)}</h1>
          <p className="mt-5 max-w-xl text-lg text-dim">{t("games.text")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label={t("games.filter")}>
          {categories.map((name) => {
            const active = name === category;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setCategory(name)}
                aria-pressed={active}
                className={`display border px-4 py-2 text-xl tracking-wide transition ${
                  active
                    ? "border-neon-violet bg-neon-violet text-white"
                    : "border-line-2 bg-panel text-dim hover:border-neon-violet/60 hover:text-fg"
                }`}
              >
                {name === ALL ? t("shop.all") : tr(`tag.${name}`, name)}
              </button>
            );
          })}
          <span className="label ml-auto text-dim">
            {visible.length} {t(visible.length === 1 ? "games.one" : "games.many")}
          </span>
        </div>

        {visible.length > 0 ? (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        ) : (
          <div className="panel mt-10 border-dashed p-16 text-center text-dim">{t("games.empty")}</div>
        )}
      </section>
    </div>
  );
}