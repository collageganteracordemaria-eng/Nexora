"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SONG_PREVIEWS, DIFFICULTY_TAG } from "@/data/songs-lite";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

const AUTOPLAY_MS = 6500;
const BARS = { "Fàcil": 1, Mitjana: 2, "Difícil": 3 } as const;

/**
 * Slider inmersivo de canciones: ocupa casi toda la pantalla, fondo con la portada de la canción,
 * tarjeta grande en 3D, miniaturas, autoplay con barra de progreso, flechas, teclado y gestos táctiles.
 */
export function SongsSlider() {
  const { t, tr } = useLanguage();
  const n = SONG_PREVIEWS.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const rail = useRef<HTMLDivElement>(null);

  const go = useCallback((delta: number) => setIndex((v) => (v + delta + n) % n), [n]);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => setIndex((v) => (v + 1) % n), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [paused, index, n]);

  // Desplaza únicamente la tira de miniaturas. scrollIntoView() también mueve
  // el viewport de la página y provocaba saltos involuntarios hasta esta sección.
  useEffect(() => {
    const container = rail.current;
    const el = container?.children[index] as HTMLElement | undefined;
    if (!container || !el) return;
    const target = el.offsetLeft - (container.clientWidth - el.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [index]);

  const song = SONG_PREVIEWS[index];
  const bars = BARS[song.difficulty];

  return (
    <section
      aria-roledescription={t("carousel.word")}
      aria-label={t("songs.aria")}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
      className="relative isolate min-h-[105vh] overflow-hidden border-y border-line outline-none"
    >
      {/* fondos apilados con fundido cruzado */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-void">
        {SONG_PREVIEWS.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={s.image}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-[-3%] h-[106%] w-[106%] max-w-none object-cover blur-[3px] transition-opacity duration-[900ms] ${i === index ? "opacity-[0.5]" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-void/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/80 to-void/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/20 to-void/80" />
      </div>

      <div className="mx-auto flex min-h-[105vh] max-w-[1900px] flex-col justify-between gap-12 px-5 py-16 sm:px-10 xl:px-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="kicker text-sm sm:text-base">{t("songs.kicker")}</p>
          <div className="flex items-center gap-3">
            <span className="tech text-lg text-dim"><b className="text-fg">{String(index + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}</span>
            <button type="button" onClick={() => go(-1)} aria-label={t("songs.prev")} className="grid h-14 w-14 place-items-center border border-line-2 bg-panel text-3xl transition hover:border-neon-violet hover:text-neon-violet">‹</button>
            <button type="button" onClick={() => go(1)} aria-label={t("songs.next")} className="grid h-14 w-14 place-items-center border border-line-2 bg-panel text-3xl transition hover:border-neon-violet hover:text-neon-violet">›</button>
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div key={song.id} className="fade-up">
            <p className="tech text-[clamp(5rem,16vw,14rem)] leading-[0.8] text-transparent [-webkit-text-stroke:2px_rgb(var(--violet)/0.7)]" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </p>
            <h2 className="display -mt-3 text-[clamp(3.6rem,9.5vw,9rem)] leading-[0.88]">{song.title}</h2>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className={`tag ${DIFFICULTY_TAG[song.difficulty]} !text-sm`}>{tr(`difficulty.${song.difficulty}`, song.difficulty)}</span>
              <span className="tag !text-sm">⏱ {song.duration}</span>
              <span className="tag !text-sm">{tr(`cat.${song.category}`, song.category)}</span>
              <span className="ml-1 inline-flex items-end gap-1" aria-label={t("songs.difficultyAria", { n: bars })}>
                {[1, 2, 3].map((b) => (
                  <i key={b} className={`block w-2 rounded-sm ${b <= bars ? "bg-neon-violet" : "bg-white/15"}`} style={{ height: 8 + b * 6 }} />
                ))}
              </span>
            </div>
            <p className="mt-5 max-w-xl text-lg text-dim">
              {t("songs.desc", { n })}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={ROUTES.santesTiles} className="btn btn-primary text-xl">{t("songs.play")}</Link>
              <Link href={ROUTES.leaderboard} className="btn text-xl">{t("home.hero.ranking")}</Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[820px] [perspective:1400px]">
            <div key={`${song.id}-card`} className="fade-up relative aspect-[5/4] overflow-hidden rounded-md border border-2 border-neon-violet shadow-hard transition duration-300 lg:hover:-translate-x-1 lg:hover:-translate-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={song.image} alt={song.title} decoding="async" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
              <Link href={ROUTES.santesTiles} aria-label={t("songs.playSong", { title: song.title })} className="absolute inset-0 grid place-items-center opacity-0 transition hover:opacity-100">
                <span className="grid h-24 w-24 place-items-center rounded-full bg-neon-violet text-4xl text-white">▶</span>
              </Link>
              <div className="lanes absolute bottom-4 right-5 !h-9" aria-hidden><span /><span /><span /><span /></div>
            </div>
          </div>
        </div>

        <div>
          <div ref={rail} className="flex gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SONG_PREVIEWS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t("songs.goTo", { title: s.title })}
                aria-current={i === index}
                className={`group relative h-24 w-40 shrink-0 overflow-hidden rounded-md border transition sm:h-32 sm:w-56 ${i === index ? "border-neon-violet border-2" : "border-line opacity-60 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-void/90 to-transparent" />
                <span className="display absolute bottom-1.5 left-2.5 right-2 truncate text-left text-lg leading-none">{s.title}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/10" aria-hidden>
            <span key={index} className="songs-progress block h-full bg-neon-violet" style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? "paused" : "running" }} />
          </div>
        </div>
      </div>
    </section>
  );
}