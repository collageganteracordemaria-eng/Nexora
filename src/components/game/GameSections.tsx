"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GameArt } from "@/components/ui/GameArt";
import { PixelIcon, type PixelIconName } from "@/components/ui/PixelIcon";
import { Reveal } from "@/components/ui/Reveal";
import { Split } from "@/components/ui/Motion";
import { useLanguage } from "@/context/LanguageContext";
import { ACCENT } from "@/data/games";
import { FALLBACK_CONTENT, GAME_CONTENT, GAME_UI, type GameVideo, type Lang, type VideoSource } from "@/data/gameContent";
import { DIFFICULTY_TAG, SONG_PREVIEWS } from "@/data/songs-lite";
import { ROUTES } from "@/lib/routes";
import type { Game } from "@/types/GameTiles";

const WRAP = "mx-auto w-full max-w-[1500px] px-5 sm:px-8";

function useGameText() {
  const { language } = useLanguage();
  const lang = (["ca", "es", "en", "fr", "de"].includes(language) ? language : "ca") as Lang;
  return { lang, ui: GAME_UI[lang] };
}

/* ----------------------------------------------------------------- cabecera */
export function GameBar({ game }: { game: Game }) {
  const { ui } = useGameText();
  const accent = ACCENT[game.accent ?? "violet"];
  return (
    <section className="relative isolate overflow-hidden border-b border-line-2" style={{ "--a": accent.rgb } as React.CSSProperties}>
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="h-full w-full scale-110 opacity-30"><GameArt slug={game.slug} priority /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/50" />
      </div>
      <div className={`${WRAP} py-7`}>
        <Link href={ROUTES.games} className="label inline-flex items-center gap-2 text-dim transition hover:text-[rgb(var(--a))]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          {ui.back}
        </Link>
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
          <h1 className="display text-[clamp(2.8rem,6vw,4.6rem)] leading-[0.9]">{game.title}</h1>
          <div className="flex flex-wrap gap-2 pb-1.5">
            <span className="tag" style={{ borderColor: "rgb(var(--a))", color: "rgb(var(--a))" }}>{game.category}</span>
            <span className="tag tag-lime">{ui.free}</span>
            {game.rating ? <span className="tag tag-amber">★ {game.rating}</span> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- vídeo */
function pickSource(video: GameVideo, lang: Lang): VideoSource | null {
  const own = video.sources[lang];
  if (own && (own.youtube || own.mp4)) return own;
  const ca = video.sources.ca;
  if (ca && (ca.youtube || ca.mp4)) return ca;
  const any = Object.values(video.sources).find((s) => s && (s.youtube || s.mp4));
  return any ?? null;
}

function VideoCard({ video, lang, ui }: { video: GameVideo; lang: Lang; ui: Record<string, string> }) {
  const [playing, setPlaying] = useState(false);
  const source = pickSource(video, lang);

  // al cambiar de idioma se vuelve al póster
  useEffect(() => setPlaying(false), [lang]);

  return (
    <figure className="hud group relative overflow-hidden border-2 border-fg/90 bg-void">
      <div className="relative aspect-video w-full">
        {source?.mp4 && playing ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video key={source.mp4} src={source.mp4} poster={video.poster} controls autoPlay playsInline className="h-full w-full bg-black object-cover" />
        ) : source?.youtube && playing ? (
          <iframe
            key={source.youtube}
            src={`https://www.youtube-nocookie.com/embed/${source.youtube}?autoplay=1&rel=0&hl=${lang}&cc_lang_pref=${lang}`}
            title={video.title[lang]}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" disabled={!source} onClick={() => setPlaying(true)} aria-label={`${ui.play}: ${video.title[lang]}`} className="absolute inset-0 block w-full text-left disabled:cursor-default">
            {video.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={video.poster} alt="" loading="lazy" className={`h-full w-full object-cover transition duration-500 ${source ? "group-hover:scale-105" : "grayscale"}`} />
            )}
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-void/10" />
            {source ? (
              <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center bg-neon-violet text-white transition group-hover:scale-110" style={{ clipPath: "polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)" }}>
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
              </span>
            ) : (
              <span className="absolute inset-0 grid place-items-center text-center">
                <span>
                  <span className="display block text-4xl">{ui.soon}</span>
                  <span className="label mt-1 block text-dim">{ui.soonText}</span>
                </span>
              </span>
            )}
          </button>
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-3 border-t border-line-2 bg-panel px-4 py-3">
        <span className="display text-2xl">{video.title[lang]}</span>
        <span className="tag">{lang.toUpperCase()}</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------- galería con visor */
function Gallery({ images, lang, ui }: { images: Array<{ src: string; alt: Record<Lang, string> }>; lang: Lang; ui: Record<string, string> }) {
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open, go]);

  return (
    <>
      <ul className="grid auto-rows-[190px] grid-cols-2 gap-4 sm:auto-rows-[230px] lg:grid-cols-4">
        {images.map((img, i) => (
          <Reveal as="li" key={img.src} delay={0.05 * i} variant="scale" className={i === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => setOpen(i)} aria-label={img.alt[lang]} className="hud group relative block h-full w-full overflow-hidden border border-line-2 bg-panel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt[lang]} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
              <span className="label absolute bottom-3 left-3 text-white opacity-0 transition group-hover:opacity-100">{img.alt[lang]}</span>
            </button>
          </Reveal>
        ))}
      </ul>

      {open !== null && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[open].src} alt={images[open].alt[lang]} className="max-h-[86vh] max-w-[92vw] border-2 border-fg/90 object-contain" onClick={(e) => e.stopPropagation()} />
          <p className="label absolute bottom-5 left-1/2 -translate-x-1/2 text-white">{images[open].alt[lang]} · {open + 1}/{images.length}</p>
          <button type="button" onClick={() => setOpen(null)} aria-label={ui.close} className="absolute right-5 top-5 grid h-11 w-11 place-items-center border border-line-2 bg-void text-xl hover:border-neon-violet">✕</button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={ui.prev} className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center border border-line-2 bg-void text-2xl hover:border-neon-violet">‹</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={ui.next} className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center border border-line-2 bg-void text-2xl hover:border-neon-violet">›</button>
            </>
          )}
        </div>
      )}
    </>
  );
}

const STEP_ICONS: PixelIconName[] = ["pad", "bolt", "star", "trophy"];

/* ------------------------------------------------------------ información */
export function GameInfo({ game }: { game: Game }) {
  const { lang, ui } = useGameText();
  const accent = ACCENT[game.accent ?? "violet"];
  const content = GAME_CONTENT[game.slug] ?? FALLBACK_CONTENT;

  return (
    <div style={{ "--a": accent.rgb } as React.CSSProperties}>
      {/* sobre el joc + fitxa */}
      <section className="border-y border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
        <div className={`${WRAP} grid gap-14 py-20 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20 lg:py-28`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label" style={{ color: "rgb(var(--a))" }}>▸ {ui.about}</span><span className="label text-dim">{game.title}</span></div>
            <Split className="display mt-8 text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[0.95]">{content.tagline[lang]}</Split>
            <div className="mt-8 space-y-5 text-[1.08rem] leading-[1.85] text-fg/75">
              {content.about[lang].map((p) => <p key={p}>{p}</p>)}
            </div>
          </Reveal>

          <Reveal delay={0.1} variant="right" className="self-start">
            <dl className="hud border-2 border-fg/90 bg-panel">
              <div className="border-b border-line-2 px-5 py-3"><span className="label" style={{ color: "rgb(var(--a))" }}>{ui.sheet}</span></div>
              {content.facts.map((f) => (
                <div key={f.label.ca} className="flex items-baseline gap-3 border-b border-line-2 px-5 py-3.5 last:border-b-0">
                  <dt className="label shrink-0 text-dim">{f.label[lang]}</dt>
                  <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-line-2" />
                  <dd className="text-right font-semibold">{f.value[lang]}</dd>
                </div>
              ))}
            </dl>
            {game.tags && (
              <ul className="mt-4 flex flex-wrap gap-2">{game.tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
            )}
          </Reveal>
        </div>
      </section>

      {/* com es juga */}
      {content.steps.length > 0 && (
        <section className="border-b border-line-2">
          <div className={`${WRAP} py-20 lg:py-28`}>
            <Reveal>
              <div className="rule flex items-center justify-between pt-3"><span className="label" style={{ color: "rgb(var(--a))" }}>▸ {ui.how}</span><span className="label text-dim">{content.steps.length} {ui.step.toLowerCase()}s</span></div>
            </Reveal>
            <ol className={`mt-12 grid gap-5 sm:grid-cols-2 ${content.steps.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {content.steps.map((s, i) => (
                <Reveal as="li" key={s.title.ca} delay={0.09 * i} variant="scale">
                  <div className="hud h-full border border-line-2 bg-panel p-6 transition duration-200 hover:-translate-y-1 hover:border-[rgb(var(--a))]">
                    <div className="flex items-start justify-between">
                      <PixelIcon name={STEP_ICONS[i % STEP_ICONS.length]} className="h-14 w-14" color="rgb(var(--a))" />
                      <span className="label text-dim">{ui.step} 0{i + 1}</span>
                    </div>
                    <h3 className="display mt-8 text-4xl">{s.title[lang]}</h3>
                    <p className="mt-3 text-dim">{s.text[lang]}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* galeria */}
      {content.images.length > 0 && (
        <section className="border-b border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
          <div className={`${WRAP} py-20 lg:py-28`}>
            <Reveal>
              <div className="rule flex items-center justify-between pt-3"><span className="label" style={{ color: "rgb(var(--a))" }}>▸ {ui.gallery}</span><span className="label text-dim">{content.images.length}</span></div>
            </Reveal>
            <div className="mt-12"><Gallery images={content.images} lang={lang} ui={ui} /></div>
          </div>
        </section>
      )}

      {/* vídeos */}
      {content.videos.length > 0 && (
        <section className="border-b border-line-2">
          <div className={`${WRAP} py-20 lg:py-28`}>
            <Reveal>
              <div className="rule flex items-center justify-between pt-3"><span className="label" style={{ color: "rgb(var(--a))" }}>▸ {ui.videos}</span><span className="label text-dim">{lang.toUpperCase()}</span></div>
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {content.videos.map((v, i) => (
                <Reveal key={v.id} delay={0.1 * i} variant={i % 2 ? "right" : "left"}><VideoCard video={v} lang={lang} ui={ui} /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- setlist y relacionados */
export function SongList() {
  const { ui } = useGameText();
  return (
    <section className={`${WRAP} pb-6 pt-16`}>
      <p className="kicker">{ui.setlist}</p>
      <h2 className="display mt-3 text-5xl">{ui.songs}</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SONG_PREVIEWS.map((song) => (
          <li key={song.id} className="hud group overflow-hidden border border-line-2 bg-panel transition hover:-translate-y-1 hover:border-neon-violet">
            <div className="relative aspect-[16/10] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={song.image} alt={song.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-panel to-transparent" />
            </div>
            <div className="p-3 pt-1">
              <h3 className="display text-xl">{song.title}</h3>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <span className={`tag ${DIFFICULTY_TAG[song.difficulty]}`}>{song.difficulty}</span>
                <span className="tag">{song.duration}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RelatedTitle() {
  const { ui } = useGameText();
  return <h2 className="display text-5xl">{ui.related}</h2>;
}
