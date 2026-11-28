"use client";

import Link from "next/link";
import type { Game } from "../../types/GameTiles";
import { ACCENT } from "@/data/games";
import { GameArt } from "./GameArt";
import { useLanguage } from "@/context/LanguageContext";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M7 4.5v15l13-7.5z" />
    </svg>
  );
}

const CHAMFER = "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)";
const SLANT = "polygon(0 0, 100% 0, calc(100% - 12px) 100%, 0 100%)";

/** Tarjeta de juego estilo selección de partida: arte, categoría en banda inclinada, valoración en barra segmentada y botón biselado. */
export function GameCard({ game }: { game: Game }) {
  const { t, tr } = useLanguage();
  const tags = (game.tags?.length ? game.tags : [game.category]).map((tag) => tr(`tag.${tag}`, tag));
  const soon = game.slug === "coming-soon" || !!game.comingSoon;
  const accent = ACCENT[game.accent ?? "violet"];
  const rating = Number(game.rating) || 0;
  const filled = Math.max(0, Math.min(5, Math.round(rating)));

  const content = (
    <>
      {/* arte */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <div className={`h-full w-full transition duration-500 group-hover:scale-[1.06] ${soon ? "grayscale" : ""}`}>
          <GameArt slug={game.slug} />
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent" />
        {soon && <div aria-hidden className="stripe absolute inset-x-0 bottom-0 !h-2 opacity-70" />}

        <span
          className="label absolute left-0 top-4 bg-[rgb(var(--a))] py-1.5 pl-3 pr-6 text-white"
          style={{ clipPath: SLANT }}
        >
          {tr(`tag.${game.category}`, game.category)}
        </span>
        {game.featured && <span className="tag tag-amber absolute right-3 top-4">{t("card.featured")}</span>}

        {/* valoración sobre el arte */}
        {!soon && (
          <div className="absolute bottom-3 left-4 flex items-center gap-3">
            <div className="segbar w-24" style={{ "--seg": "rgb(var(--a))" } as React.CSSProperties} aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} className={i < filled ? "on" : ""} style={i < filled ? { background: "rgb(var(--a))" } : undefined} />
              ))}
            </div>
            <span className="tech text-lg leading-none text-fg">{rating ? rating.toFixed(1) : "–"}</span>
          </div>
        )}
        {soon && <span className="tag absolute bottom-3 left-4">{t("common.inDev")}</span>}
      </div>

      {/* texto */}
      <div className="flex flex-1 flex-col border-t-2 border-[rgb(var(--a))] p-5 pt-4">
        <h3 className="display text-[2.2rem]">{tr(`game.${game.slug}.title`, game.title)}</h3>
        <p className="mt-2 line-clamp-2 text-[0.93rem] leading-snug text-dim">{tr(`game.${game.slug}.description`, game.description)}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>

        <div className="mt-auto pt-5">
        <span
          aria-hidden
          className={`flex items-center justify-between px-4 py-3 font-display text-lg font-bold uppercase tracking-[0.12em] transition-colors ${
            soon
              ? "bg-white/[0.05] text-dim"
              : "bg-[rgb(var(--a)/0.14)] text-[rgb(var(--a))] group-hover:bg-[rgb(var(--a))] group-hover:text-white"
          }`}
          style={{ clipPath: CHAMFER }}
        >
          <span className="flex items-center gap-2">
            {soon ? <span aria-hidden>🔒</span> : <PlayIcon />}
            {soon ? t("card.soon") : t("card.play")}
          </span>
          {!soon && <span className="transition-transform duration-200 group-hover:translate-x-1">▸▸</span>}
        </span>
        </div>
      </div>
    </>
  );

  // --violet se redefine en la tarjeta: así las esquinas HUD y las etiquetas toman el color del juego.
  const vars = { "--a": accent.rgb, "--violet": accent.rgb } as React.CSSProperties;

  return soon ? (
    <div aria-disabled="true" style={vars} className="relative flex h-full cursor-not-allowed flex-col overflow-hidden border border-dashed border-line-2 bg-panel opacity-80">
      {content}
    </div>
  ) : (
    <Link href={`/games/${game.slug}`} style={vars} className="hud group relative flex h-full flex-col overflow-hidden border border-line-2 bg-panel transition duration-200 hover:-translate-y-1 hover:border-[rgb(var(--a))]">
      {content}
    </Link>
  );
}