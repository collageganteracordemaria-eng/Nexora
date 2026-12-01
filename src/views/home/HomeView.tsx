"use client";

import Link from "next/link";
import { GameCard } from "@/components/ui/GameCard";
import { GameArt } from "@/components/ui/GameArt";
import { Reveal } from "@/components/ui/Reveal";
import { Split, ScrollWords } from "@/components/ui/Motion";
import { SONG_PREVIEWS } from "@/data/songs-lite";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { HeroPlay } from "@/components/home/HeroPlay";
import { PixelIcon, type PixelIconName } from "@/components/ui/PixelIcon";
import { SongsSlider } from "@/components/home/SongsSlider";
import { CommunityVoices } from "@/components/home/CommunityVoices";
import { AuthOnly } from "@/components/shared/RequireAuth";
import { MissionsTeaser } from "@/components/home/MissionsTeaser";
import { CommunityTeaser } from "@/components/home/CommunityTeaser";
import { LeaderboardTable } from "@/components/home/HomeLeaderboard";
import { ACCENT, GAMES } from "@/data/games";
import { getLatestUpdates, formatUpdateDate, updateTagClass, UPDATES } from "@/data/update";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";
import { ROUTES } from "@/lib/routes";

function PlayIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M7 4.5v15l13-7.5z" />
    </svg>
  );
}

/** Cabecera de sección: regla gruesa con número y etiqueta, y un titular enorme debajo. */
function SectionHead({ n, kicker, title, action }: { n: string; kicker: string; title: React.ReactNode; action?: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div>
      <div className="rule flex items-center justify-between pt-3">
        <span className="label text-neon-violet">▸ {t("home.level")} {n}</span>
        <span className="label text-dim">{kicker}</span>
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
        <Split className="display text-[clamp(3rem,7.5vw,6rem)]">{title}</Split>
        {action}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- HERO */
function Hero() {
  const { t } = useLanguage();
  return (
    <section className="relative isolate overflow-hidden border-b border-line-2">
      {/* carriles al fondo: cuatro líneas verticales muy tenues, como las del juego */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 mx-auto grid max-w-[1900px] grid-cols-4 px-5 sm:px-10 xl:px-14">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`border-l border-line ${i === 3 ? "border-r" : ""}`} />)}
      </div>
      <div className="mx-auto grid min-h-[calc(100vh-68px)] max-w-[1900px] items-center gap-10 px-5 py-10 sm:px-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-14 lg:py-14 xl:px-14">
        <div className="fade-up">
          <p className="kicker mb-6">{t("home.hero.kicker")}</p>
          <Split as="h1" className="display text-[clamp(3.4rem,6.4vw,6.8rem)] leading-[0.88]">
            {t("home.hero.l1")}<br />
            <span className="hl">{t("home.hero.l2")}</span><br />
            {t("home.hero.l3")}
          </Split>
          <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-dim">
            {t("home.hero.text")}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={ROUTES.games} className="btn btn-primary text-xl"><PlayIcon /> {t("home.hero.explore")}</Link>
            <Link href={ROUTES.leaderboard} className="btn text-xl">{t("home.hero.ranking")}</Link>
          </div>
          <p className="label mt-7 text-dim"><span className="blink text-neon-violet">▶</span> {t("home.hero.player")}</p>
          <dl className="hud mt-8 max-w-md space-y-4 border border-line-2 bg-void/60 p-5">
            {[
              [t("home.hero.stat.games"), 3, 10, "", "03"],
              [t("home.hero.stat.songs"), 10, 10, "amber", "10"],
              [t("home.hero.stat.price"), 10, 10, "green", "0 €"],
            ].map(([label, on, total, tone, value]) => (
              <div key={label as string} className="grid grid-cols-[5.5rem_1fr_3.2rem] items-center gap-4">
                <dt className="label text-dim">{label}</dt>
                <dd className={`segbar ${tone}`} aria-hidden>
                  {Array.from({ length: total as number }, (_, i) => <i key={i} className={i < (on as number) ? "on" : ""} />)}
                </dd>
                <dd className="tech text-right text-2xl text-fg">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative min-w-0">
          {/* marco desplazado: efecto de cartel pegado */}
          <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 border-2 border-neon-violet sm:translate-x-4 sm:translate-y-4 xl:translate-x-5 xl:translate-y-5" />
          <div className="relative"><FeaturedCarousel /></div>
        </div>
      </div>
    </section>
  );
}

/** Cinta de portadas de las canciones de Santes Tiles: se desplaza sola y se pausa al pasar el ratón. */
function CoverStrip() {
  const { t, tr } = useLanguage();
  const row = (key: string) => (
    <span key={key} className="flex shrink-0 gap-4 pr-4">
      {SONG_PREVIEWS.map((song) => (
        <Link key={song.id + key} href="/games/santes-tiles" tabIndex={key === "b" ? -1 : 0} className="hud group relative block h-[210px] w-[350px] shrink-0 overflow-hidden border border-line-2 bg-panel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={song.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />
          <span className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
            <span className="display text-[1.6rem] leading-none">{song.title}</span>
            <span className="label text-dim">{song.duration}</span>
          </span>
          <span className="tag absolute left-3 top-3">{tr(`difficulty.${song.difficulty}`, song.difficulty)}</span>
        </Link>
      ))}
    </span>
  );
  return (
    <div className="border-b border-line-2 bg-void py-6" aria-label={t("home.strip.aria")}>
      <div className="marquee"><div className="marquee-track" style={{ animationDuration: "60s" }}>{row("a")}{row("b")}</div></div>
    </div>
  );
}

/** Frase grande que se enciende palabra a palabra al hacer scroll. */
function Manifest() {
  const { t } = useLanguage();
  return (
    <section className="border-b border-line-2">
      <div className="mx-auto max-w-[1500px] px-5 py-28 sm:px-10 lg:py-40 xl:px-16">
        <p className="kicker mb-10">{t("home.manifest.kicker")}</p>
        <ScrollWords
          className="display text-[clamp(2.8rem,7.4vw,7rem)] leading-[0.96]"
          text={t("home.manifest.text")}
        />
      </div>
    </section>
  );
}

/* --------------------------------------------------------- MEJORES JUEGOS */
const TOP_ORDER = ["santes-tiles", "gegants-runner", "gegants-bros"];

function TopGames() {
  const { t, tr } = useLanguage();
  const top = TOP_ORDER.map((slug) => GAMES.find((g) => g.slug === slug)!).filter(Boolean);
  return (
    <section className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
      <Reveal>
        <SectionHead n="01" kicker={t("home.s01.kicker")} title={rich(t("home.s01.title"))} action={<Link href={ROUTES.games} className="btn btn-sm">{t("home.s01.cta")}</Link>} />
      </Reveal>
      <ol className="mt-12 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <Reveal as="li" variant="left">
          <Link
            href={`/games/${top[0].slug}`}
            className="hud group relative flex h-full min-h-[560px] flex-col justify-end overflow-hidden rounded-md border-2 border-fg/90 transition duration-200 hover:-translate-y-1 xl:min-h-[720px]"
          >
            <div className="absolute inset-0 transition duration-700 group-hover:scale-105"><GameArt slug={top[0].slug} priority /></div>
            <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-transparent" />
            <span className="display absolute left-6 top-4 text-[8rem] leading-none text-transparent [-webkit-text-stroke:2px_rgb(var(--text))]">1</span>
            <div className="relative p-6 sm:p-8">
              <div className="flex flex-wrap gap-2">
                <span className="tag tag-violet">{tr(`tag.${top[0].category}`, top[0].category)}</span>
                <span className="tag !text-neon-amber">★ {top[0].rating}</span>
              </div>
              <h3 className="display mt-4 text-[clamp(3rem,6.4vw,5rem)]">{top[0].title}</h3>
              <p className="mt-3 max-w-xl text-fg/80">{tr(`game.${top[0].slug}.description`, top[0].description)}</p>
              <span className="btn btn-primary mt-7"><PlayIcon className="h-4 w-4" /> {t("common.playNow")}</span>
            </div>
          </Link>
        </Reveal>
        <li className="grid gap-8">
          {top.slice(1).map((game, i) => {
            const accent = ACCENT[game.accent ?? "violet"];
            return (
              <Reveal key={game.slug} delay={0.12 * (i + 1)} variant="right">
                <div
                  aria-disabled="true"
                  style={{ "--a": accent.rgb } as React.CSSProperties}
                  className="relative grid min-h-[240px] cursor-not-allowed grid-cols-[1fr_1.05fr] overflow-hidden rounded-md border border-dashed border-line-2 bg-panel xl:min-h-[300px]"
                >
                  <div className="relative flex flex-col justify-center p-5 sm:p-6">
                    <span className="display text-6xl leading-none text-transparent [-webkit-text-stroke:2px_rgb(var(--a))]">{i + 2}</span>
                    <h3 className="display mt-2 text-[2.3rem]">{game.title}</h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className={`tag ${accent.tag}`}>{tr(`tag.${game.category}`, game.category)}</span>
                      <span className="tag">{t("common.inDev")}</span>
                    </div>
                  </div>
                  <div className="relative overflow-hidden">
                    <div className="h-full w-full grayscale"><GameArt slug={game.slug} /></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/30 to-transparent" />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </li>
      </ol>
    </section>
  );
}

/* --------------------------------------------------------------- CATÁLOGO */
function Catalog() {
  const { t } = useLanguage();
  return (
    <section id="cataleg" className="border-y border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
      <div className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
        <Reveal>
          <SectionHead n="02" kicker={t("home.s02.kicker")} title={t("home.s02.title")} action={<Link href={ROUTES.games} className="btn btn-sm">{t("home.s02.cta")}</Link>} />
        </Reveal>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
          {GAMES.map((game, i) => (
            <Reveal key={game.id} delay={0.05 * (i % 4)} className="h-full">
              <GameCard game={game} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function NexoraAbout() {
  const { t } = useLanguage();
  return (
    <section className="border-b border-line-2" aria-labelledby="nexora-about-title">
      <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-10 lg:py-28 xl:px-16">
        <p className="kicker mb-5">{t("home.manifest.kicker")}</p>
        <h2 id="nexora-about-title" className="display max-w-5xl text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98]">
          {t("home.seo.title")}
        </h2>
        <div className="mt-8 grid gap-6 text-lg leading-relaxed text-dim md:grid-cols-2">
          <p>{t("home.seo.text")}</p>
          <p>{t("home.seo.santes")}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href={ROUTES.games} className="btn btn-primary">{t("home.s02.cta")}</Link>
          <Link href="/about" className="btn">{t("home.seo.about")}</Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ PROVA-HO */
function TryIt() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
      <div className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 03</span><span className="label text-dim">{t("home.try.kicker")}</span></div>
          <Split className="display mt-6 text-[clamp(3rem,7vw,5.8rem)]">{rich(t("home.try.title"))}</Split>
          <p className="mt-6 max-w-md text-lg text-dim">{t("home.try.text")}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/games/santes-tiles" className="btn btn-primary">{t("home.try.fullGame")}</Link>
            <Link href={ROUTES.register} className="btn">{t("home.try.saveRecords")}</Link>
          </div>
        </Reveal>
        <Reveal delay={0.1}><HeroPlay /></Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- RÀNQUING */
function Ranking() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 04</span><span className="label text-dim">{t("home.rank.kicker")}</span></div>
          <Split className="display mt-6 text-[clamp(3rem,7.5vw,6rem)]">{rich(t("home.rank.title"))}</Split>
          <p className="mt-6 max-w-md text-lg text-dim">{t("home.rank.text")}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={ROUTES.leaderboard} className="btn btn-primary">{t("home.rank.full")}</Link>
            <Link href={ROUTES.register} className="btn">{t("home.rank.create")}</Link>
          </div>
        </Reveal>
        <div className="self-start"><LeaderboardTable limit={5} /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ CÓMO SE JUEGA */
const STEPS: ReadonlyArray<{ n: string; icon: PixelIconName }> = [
  { n: "01", icon: "key" },
  { n: "02", icon: "pad" },
  { n: "03", icon: "trophy" },
];

function HowItWorks() {
  const { t } = useLanguage();
  return (
    <section className="border-y border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
      <div className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
        <Reveal>
          <SectionHead n="05" kicker={t("home.how.kicker")} title={rich(t("home.how.title"))} />
        </Reveal>
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.n} delay={0.12 * i} variant="scale">
              <div className="hud flex h-full flex-col border border-line-2 bg-panel p-7 transition duration-200 hover:-translate-y-1 hover:border-neon-violet">
                <div className="flex items-start justify-between">
                  <PixelIcon name={step.icon} className="h-16 w-16" />
                  <span className="label text-dim">{t("home.how.step")} {step.n}</span>
                </div>
                <h3 className="display mt-10 text-5xl">{t(`home.how.${i + 1}.title`)}</h3>
                <p className="mt-4 max-w-sm text-dim">{t(`home.how.${i + 1}.text`)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- COINS */
function Coins() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-[1800px] px-5 py-20 sm:px-10 xl:px-16">
      <Reveal className="relative grid items-center gap-8 border-2 border-fg/90 bg-panel p-8 shadow-hard-paper sm:p-12 md:grid-cols-[auto_1fr_auto]">
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden>
          <circle cx="60" cy="60" r="56" fill="rgb(var(--amber))" stroke="#140a06" strokeWidth="4" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="#140a06" strokeWidth="3" strokeDasharray="3 7" />
          <path d="M44 82V38h10l16 26V38h10v44H70L54 56v26z" fill="#140a06" />
        </svg>
        <div>
          <h2 className="display text-[clamp(2.6rem,5.5vw,4.6rem)]">Nexora <em>Coins</em></h2>
          <p className="mt-3 max-w-xl text-lg text-dim">
            {t("home.coins.text")}
          </p>
        </div>
        <Link href={ROUTES.shop} className="btn btn-primary text-lg">{t("home.coins.cta")}</Link>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ NOVETATS */
function Updates() {
  const { t, pick, language } = useLanguage();
  const latest = getLatestUpdates(3);
  if (latest.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1800px] px-5 pb-24 pt-24 sm:px-10 xl:px-16">
      <Reveal>
        <SectionHead
          n="06"
          kicker={t("home.updates.kicker")}
          title={t("home.updates.title")}
          action={UPDATES.length > latest.length ? <Link href={ROUTES.news} className="btn btn-sm">{t("home.updates.all")}</Link> : undefined}
        />
      </Reveal>
      <ul className="relative mt-12 border-l-2 border-line-2 pl-8 sm:pl-12">
        {latest.map((update) => (
          <Reveal as="li" key={update.id} variant="left" className="group relative grid items-baseline gap-x-8 gap-y-2 py-7 sm:grid-cols-[8rem_8rem_1fr]">
            <span aria-hidden className="absolute -left-[2.45rem] top-9 h-3.5 w-3.5 border-2 border-neon-violet bg-void transition-colors group-hover:bg-neon-violet sm:-left-[3.45rem]" />
            <span className="label text-neon-violet">{formatUpdateDate(update.date, language)}</span>
            <span className={`tag w-fit ${updateTagClass(update.tag)}`}>{t(`upd.tag.${update.tag}`)}</span>
            <div>
              <h3 className="display text-3xl transition-colors group-hover:text-neon-violet sm:text-4xl">{pick(update.title)}</h3>
              <p className="mt-1 max-w-3xl text-dim">{pick(update.description)}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------- QUI HI HA DARRERE */
const MAKER_PILLARS: ReadonlyArray<{ n: string; tone: string }> = [
  { n: "01", tone: "" },
  { n: "02", tone: "amber" },
  { n: "03", tone: "green" },
  { n: "04", tone: "" },
];

const MAKER_STACK = ["Next.js", "React", "TypeScript", "Node.js", "MongoDB", "Flutter"];
const pad2 = (n: number) => String(n).padStart(2, "0");

function Maker() {
  const { t } = useLanguage();
  const stats: ReadonlyArray<[string, string]> = [
    [pad2(GAMES.length), t("home.hero.stat.games")],
    [pad2(SONG_PREVIEWS.length), t("home.hero.stat.songs")],
    ["01", t("home.maker.stat.creator")],
    ["MTR", t("home.maker.stat.roots")],
  ];

  return (
    <section className="relative isolate overflow-hidden border-y-2 border-fg/90" style={{ background: "linear-gradient(125deg, rgb(var(--bg-2)), rgb(var(--surface)) 58%, rgb(var(--bg)))" }}>
      {/* número gigante de fondo */}
      <span aria-hidden className="display pointer-events-none absolute -right-6 -top-10 select-none text-[clamp(14rem,32vw,34rem)] leading-none text-transparent [-webkit-text-stroke:2px_rgb(var(--text)/0.06)]">001</span>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 mx-auto grid max-w-[1800px] grid-cols-4 px-5 sm:px-10 xl:px-16">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`border-l border-line ${i === 3 ? "border-r" : ""}`} />)}
      </div>

      <div className="relative mx-auto max-w-[1800px] px-5 py-24 sm:px-10 lg:py-32 xl:px-16">
        <div className="grid items-start gap-14 lg:grid-cols-[0.62fr_1.38fr] lg:gap-20">
          {/* carta de jugador */}
          <Reveal variant="clip" className="mx-auto w-full max-w-md lg:sticky lg:top-28">
            <div className="hud border-2 border-fg/90 bg-void shadow-hard-paper">
              <div className="flex items-center justify-between border-b border-line-2 px-4 py-2.5">
                <span className="label text-neon-violet">{t("home.maker.player")}</span>
                <span className="label text-dim">{t("home.maker.creatorLevel")}</span>
              </div>
              <div className="relative overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/team/aniol.jpg" alt={t("home.maker.imgAlt")} className="aspect-[4/4.6] w-full object-cover object-top transition duration-700 hover:scale-[1.04]" loading="lazy" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="display text-5xl leading-none">Aniol</p>
                  <p className="label mt-2 text-white/75">Full stack · Mataró</p>
                </div>
              </div>
              <dl className="grid grid-cols-2 divide-x divide-y divide-line-2 border-t border-line-2">
                {stats.map(([value, label]) => (
                  <div key={label} className="px-5 py-4">
                    <dd className="tech text-4xl text-fg">{value}</dd>
                    <dt className="label mt-1 text-[0.6rem] text-dim">{label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          {/* historia + pilares */}
          <div>
            <Reveal>
              <p className="kicker">{t("home.maker.kicker")}</p>
              <Split className="display mt-5 text-[clamp(3.5rem,8.2vw,8rem)] leading-[0.86]">{rich(t("home.maker.title"))}</Split>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-dim sm:text-xl">
                {rich(t("home.maker.text"))}
              </p>
            </Reveal>

            <ol className="mt-14 border-t-2 border-fg/90">
              {MAKER_PILLARS.map((pillar, i) => (
                <Reveal as="li" key={pillar.n} delay={0.07 * i} variant="left">
                  <div className="group grid items-center gap-x-6 gap-y-2 border-b border-line-2 py-6 transition-colors hover:bg-white/[0.03] sm:grid-cols-[3.5rem_minmax(0,14rem)_1fr_7rem] sm:px-3">
                    <span className="label text-neon-violet">{pillar.n}</span>
                    <h3 className="display text-4xl transition-colors group-hover:text-neon-violet sm:text-[2.6rem]">{t(`home.maker.p${i + 1}.title`)}</h3>
                    <p className="text-dim">{t(`home.maker.p${i + 1}.text`)}</p>
                    <span className={`segbar ${pillar.tone} hidden sm:flex`} aria-hidden>
                      {Array.from({ length: 5 }, (_, k) => <i key={k} className="on" />)}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ol>

            <Reveal delay={0.1}>
              <p className="label mt-8 text-dim">
                {t("home.maker.builtWith")} <span className="text-fg/80">{MAKER_STACK.join(" · ")}</span>
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/team" className="btn btn-primary">{t("home.maker.team")} <span aria-hidden>↗</span></Link>
                <Link href="/about-me" className="btn">{t("aboutMe")} <span aria-hidden>↗</span></Link>
                <Link href={ROUTES.contact} className="link-arrow ml-2">{t("home.maker.talk")} <span aria-hidden>→</span></Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden">
      <div className="stripe" aria-hidden />
      {/* cuatro carriles tenues, como en el hero */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto grid max-w-[1800px] grid-cols-4 px-5 sm:px-10 xl:px-16">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`border-l border-line ${i === 3 ? "border-r" : ""}`} />)}
      </div>
      <div className="relative mx-auto grid max-w-[1800px] items-end gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:py-32 xl:px-16">
        <Reveal>
          <p className="kicker">{t("home.final.kicker")}</p>
          <Split className="display mt-6 text-[clamp(4.4rem,13vw,12rem)] leading-[0.86]">
            {t("home.final.l1")}<br />
            <span className="text-neon-violet">{t("common.start")}</span>
          </Split>
        </Reveal>
        <Reveal delay={0.1} className="lg:pb-4">
          <p className="max-w-md text-lg text-dim sm:text-xl">{t("home.final.text")}</p>
          <div className="mt-9 flex flex-col items-stretch gap-4 sm:max-w-sm">
            <Link href={ROUTES.register} className="btn btn-primary text-xl">{t("home.final.create")}</Link>
            <Link href={ROUTES.games} className="btn text-xl">{t("home.final.look")}</Link>
            <Link href={ROUTES.contact} className="link-arrow mt-2 self-start">{t("contact")} <span aria-hidden>→</span></Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function HomeView() {
  return (
    <>
      <Hero />
      <CoverStrip />
      <Manifest />
      <TopGames />
      <Catalog />
      <NexoraAbout />
      <SongsSlider />
      <TryIt />
      <AuthOnly><MissionsTeaser /></AuthOnly>
      <AuthOnly><Ranking /></AuthOnly>
      <AuthOnly><CommunityTeaser /></AuthOnly>
      <HowItWorks />
      <AuthOnly><Coins /></AuthOnly>
      <Updates />
      <Maker />
      <CommunityVoices />
      <FinalCta />
    </>
  );
}
