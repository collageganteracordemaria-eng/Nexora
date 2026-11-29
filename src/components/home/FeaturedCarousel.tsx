"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GAMES } from "@/data/games";
import { GameArt } from "@/components/ui/GameArt";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

const INTERVAL = 6500;

export function FeaturedCarousel() {
  const { t, tr } = useLanguage();
  const slides = GAMES.filter((game) => game.slug !== "coming-soon");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const goTo = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % slides.length), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [paused, slides.length, index]);

  const active = slides[index];

  return (
    <section
      aria-label={t("carousel.aria")}
      aria-roledescription={t("carousel.word")}
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") goTo(index - 1);
        if (event.key === "ArrowRight") goTo(index + 1);
      }}
      onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchX.current;
        if (Math.abs(delta) > 50) goTo(index + (delta < 0 ? 1 : -1));
        touchX.current = null;
      }}
      className="relative overflow-hidden rounded-md border-2 border-fg/90 bg-panel outline-none"
    >
      {/* escenario grande */}
      <div className="relative h-[min(34rem,calc(100svh-9rem))] min-h-[430px] w-full min-w-0 overflow-hidden sm:h-[600px] lg:h-[min(82vh,880px)] lg:min-h-[680px]">
        <div key={active.slug} className="absolute inset-0 animate-[fade-up_.45s_ease-out]">
          <GameArt slug={active.slug} priority={index === 0} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-void/50 via-transparent to-transparent" />

        <span className="label absolute left-4 top-4 max-w-[62%] truncate border border-white/30 bg-void/80 px-3 py-1 text-white/90 sm:left-7 sm:top-7 sm:max-w-none">
          {t("carousel.discover")}
        </span>
        <span className="tech absolute right-4 top-4 text-base text-white/80 sm:right-7 sm:top-7 sm:text-xl">
          {String(index + 1).padStart(2, "0")}<span className="text-white/40"> / {String(slides.length).padStart(2, "0")}</span>
        </span>

        <div className="absolute bottom-0 left-0 right-0 flex min-w-0 items-end justify-between gap-4 p-5 sm:gap-5 sm:p-9 lg:p-12">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag tag-violet">{tr(`tag.${active.category}`, active.category)}</span>
              {active.rating ? <span className="tag !text-neon-amber">★ {active.rating}</span> : null}
              {active.comingSoon ? <span className="tag">{t("common.inDev")}</span> : null}
            </div>
            <h2 className="display mt-3 max-w-full !text-[clamp(2.1rem,10.5vw,3.1rem)] !leading-[.92] [overflow-wrap:break-word] [text-wrap:balance] sm:mt-4 sm:!text-7xl lg:!text-8xl xl:!text-[9rem]">{active.title}</h2>
            <p className="mt-2.5 line-clamp-3 max-w-2xl text-[13px] leading-snug text-white/85 sm:mt-3 sm:text-base lg:text-lg">{tr(`game.${active.slug}.description`, active.description)}</p>
            <Link href={ROUTES.game(active.slug)} className="btn btn-primary mt-6 hidden sm:inline-flex">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
              {active.comingSoon ? t("carousel.seeGame") : t("common.playNow")}
            </Link>
          </div>
          <Link href={ROUTES.game(active.slug)} aria-label={t("carousel.playGame", { title: active.title })} className="grid h-12 w-12 shrink-0 place-items-center bg-neon-violet text-xl text-white transition hover:-translate-y-1 sm:hidden">▶</Link>
        </div>

        {slides.length > 1 && (
          <>
            <button type="button" onClick={() => goTo(index - 1)} aria-label={t("carousel.prev")} className="absolute left-2 top-[34%] grid h-10 w-10 -translate-y-1/2 place-items-center border border-white/30 bg-void/80 text-2xl text-white transition hover:border-neon-violet hover:text-neon-violet sm:left-5 sm:h-14 sm:w-14">‹</button>
            <button type="button" onClick={() => goTo(index + 1)} aria-label={t("carousel.next")} className="absolute right-2 top-[34%] grid h-10 w-10 -translate-y-1/2 place-items-center border border-white/30 bg-void/80 text-2xl text-white transition hover:border-neon-violet hover:text-neon-violet sm:right-5 sm:h-14 sm:w-14">›</button>
          </>
        )}
      </div>

      {/* barra de progreso del autoplay */}
      <div aria-hidden className="h-[3px] w-full bg-white/10">
        <div key={`${index}-${paused}`} className="h-full origin-left bg-neon-violet" style={paused ? { width: 0 } : { animation: `carousel-progress ${INTERVAL}ms linear forwards` }} />
      </div>

      {/* selector de juegos */}
      <div className="flex snap-x snap-mandatory items-stretch gap-px overflow-x-auto bg-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
        {slides.map((game, i) => (
          <button
            key={game.id}
            type="button"
            onClick={() => goTo(i)}
            aria-current={i === index ? "true" : undefined}
            aria-label={t("carousel.viewGame", { title: game.title })}
            className={`group flex min-w-[10.5rem] shrink-0 snap-start items-center gap-3 bg-panel px-4 py-3 text-left transition sm:min-w-[8.5rem] sm:flex-1 sm:shrink ${i === index ? "shadow-[inset_0_-3px_0_rgb(var(--violet))]" : "opacity-70 hover:opacity-100"}`}
          >
            <span className={`tech shrink-0 whitespace-nowrap text-lg ${i === index ? "text-neon-violet" : "text-dim"}`}>{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="display block whitespace-nowrap text-base leading-none sm:truncate sm:text-lg">{game.title}</span>
              <span className="label mt-1 block truncate text-[0.55rem] text-dim">{tr(`tag.${game.category}`, game.category)}</span>
            </span>
          </button>
        ))}
        <Link href={ROUTES.games} className="label flex shrink-0 snap-start items-center whitespace-nowrap bg-panel px-5 text-neon-violet hover:underline sm:shrink">{t("carousel.all")}</Link>
      </div>

      <style>{`@keyframes carousel-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }`}</style>
    </section>
  );
}