"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";
import { Reveal } from "@/components/ui/Reveal";
import { BuiltExplorer, SceneWeb } from "@/components/ui/BuiltExplorer";
import { SceneSushi, SceneAgenda, SceneAtlas } from "@/components/ui/ProjectScenes";
import { TechTree } from "@/components/ui/TechTree";
import { TechMap } from "@/components/ui/TechMap";
import { Split, ScrollWords, Parallax } from "@/components/ui/Motion";

const WRAP = "mx-auto w-full max-w-[1280px] px-5 sm:px-10";

const PROJECTS = [
  { n: "01", id: "sushikick", name: "SushiKick", stack: ["Vue", "Laravel", "Leaflet"], Scene: SceneSushi },
  { n: "02", id: "tradicions", name: "Tradicions Mataró", stack: ["Node.js", "Express", "JavaScript"], Scene: SceneAgenda },
  { n: "03", id: "atlas", name: "Atlas", stack: ["Atlas", "Urano", "Gea"], Scene: SceneAtlas },
  { n: "04", id: "nexora", name: "NEXORA", stack: ["Next.js", "React", "Canvas"], Scene: SceneWeb },
] as const;


const CREDITS = [1, 2, 3, 4, 5] as const;

export function TeamView() {
  const { t } = useLanguage();
  return (
    <main className="overflow-x-clip">
      {/* ------------------------------------------------ PORTADA: selecció de jugador */}
      <section className="relative border-b border-line-2">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:24px_24px]" />
        <Parallax speed={0.12} className="pointer-events-none absolute right-[-2%] top-24 hidden select-none lg:block">
          <span aria-hidden className="display block text-[22rem] leading-none text-transparent [-webkit-text-stroke:2px_rgb(var(--text)/0.07)]">01</span>
        </Parallax>
        <div className={`${WRAP} relative pb-20 pt-10 lg:pb-28`}>
          <div className="flex items-center justify-between border-b border-line-2 pb-3">
            <span className="label text-dim">{t("footer.link.teamCredits")}</span>
            <span className="label text-dim">{t("team.select")}</span>
          </div>

          <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="eyebrow">{t("team.eyebrow")}</p>
              <Split as="h1" className="display mt-6 text-[clamp(4rem,10.5vw,9.5rem)] leading-[0.86]">
                {rich(t("team.title"))}
              </Split>
              <p className="mt-9 max-w-xl text-lg text-dim sm:text-xl">
                {t("team.text")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a href="#perfil" className="btn btn-primary">{t("team.meet")}</a>
                <Link href="/contact" className="link-arrow">{t("team.writeMe")} <span aria-hidden>→</span></Link>
              </div>
            </div>

            {/* fitxa del jugador */}
            <Reveal className="mx-auto w-full max-w-[420px]">
              <div className="hud border-2 border-fg/90 bg-panel">
                <div className="flex items-center justify-between border-b border-line-2 px-4 py-2.5">
                  <span className="label flex items-center gap-2 text-fg"><span className="blink inline-block h-2 w-2 bg-neon-violet" />{t("team.player1")}</span>
                  <span className="label text-neon-violet">{t("team.ready")}</span>
                </div>
                <div className="relative aspect-[4/4.4] overflow-hidden bg-[#0c0c0c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/team/aniol.jpg" alt={t("team.imgAlt")} className="h-full w-full object-cover object-[50%_8%]" />
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-panel to-transparent" />
                </div>
                <div className="px-5 pb-5 pt-1">
                  <p className="display text-5xl">Aniol</p>
                  <p className="label mt-1 text-dim">Full stack developer · Mataró</p>
                  <dl className="mt-5 grid grid-cols-3 border-t border-line-2 pt-4 text-center">
                    {[["3+", t("team.stat.years")], ["4", t("team.stat.projects")], ["3", t("team.stat.languages")]].map(([n, l], i) => (
                      <div key={l} className={i > 0 ? "border-l border-line-2" : ""}>
                        <dt className="display text-3xl text-neon-violet">{n}</dt>
                        <dd className="label text-dim">{l}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
              {/* ranuras libres */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[2, 3, 4].map((n) => t("team.playerN", { n })).map((p) => (
                  <div key={p} className="border border-dashed border-line-2 px-2 py-3 text-center">
                    <p className="display text-2xl text-dim/60">?</p>
                    <p className="label text-[0.6rem] text-dim/70">{p}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ PERFIL */}
      <section id="perfil" className="border-b border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
        <div className={`${WRAP} grid gap-14 py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 01</span><span className="label text-dim">{t("team.profile.kicker")}</span></div>
            <p className="eyebrow mt-10">{t("team.profile.eyebrow")}</p>
            <h2 className="display mt-5 text-[clamp(3rem,5.6vw,5rem)] leading-[0.9] text-neon-violet">
              {t("team.profile.title")}
            </h2>
            <ul className="mt-9 flex flex-wrap gap-3" aria-label={t("team.langsAria")}>
              {[[t("team.lang.en"), "B2"], [t("team.lang.es"), "C2"], [t("team.lang.ca"), "C2"]].map(([lang, level]) => (
                <li key={lang} className="tag !px-4 !py-2 !text-[0.72rem]">{lang} <b className="text-neon-violet">{level}</b></li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href="https://drakefistfire.github.io/web/" target="_blank" rel="noopener noreferrer" className="link-arrow">Portfolio <span aria-hidden>↗</span></a>
              <a href="https://github.com/DRAKEFISTFIRE" target="_blank" rel="noopener noreferrer" className="link-arrow">GitHub <span aria-hidden>↗</span></a>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ScrollWords
              className="display mb-10 text-[clamp(2rem,3.4vw,3rem)] leading-[1.02]"
              text={t("team.words")}
            />
            <div className="space-y-6 text-[1.08rem] leading-[1.9] text-fg/75">
              <p>{t("team.bio1")}</p>
              <p>{t("team.bio2")}</p>
              <p>{t("team.bio3")}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ PROJECTES */}
      <section className="border-b border-line-2">
        <div className={`${WRAP} py-24`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 02</span><span className="label text-dim">{t("team.projects.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3rem,7vw,6rem)]">{rich(t("team.projects.title"))}</Split>
          </Reveal>
          <div className="mt-12">
            {PROJECTS.map((p, i) => (
              <div key={p.name} className="pb-8 lg:sticky" style={{ top: `${92 + i * 26}px` }}>
                <article className="hud grid min-h-[440px] border-2 border-fg/90 bg-panel lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="flex flex-col p-7 sm:p-10">
                    <div className="flex items-start justify-between">
                      <span className="display text-7xl leading-none text-transparent [-webkit-text-stroke:1.5px_rgb(var(--violet))]">{p.n}</span>
                      <span className="tag">{t(`team.p.${p.id}.state`)}</span>
                    </div>
                    <h3 className="display mt-8 text-[clamp(2.8rem,4.6vw,4.4rem)]">{p.name}</h3>
                    <p className="mt-3 max-w-md flex-1 text-dim">{t(`team.p.${p.id}.text`)}</p>
                    <ul className="mt-8 flex flex-wrap gap-2">{p.stack.map((t) => <li key={t} className="tag tag-violet">{t}</li>)}</ul>
                  </div>
                  <div className="relative border-t-2 border-fg/90 bg-void lg:border-l-2 lg:border-t-0">
                    <svg viewBox="0 0 640 440" className="h-full w-full" role="img" aria-label={p.name}><p.Scene /></svg>
                    <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(0deg,rgb(0_0_0/0.16)_0_1px,transparent_1px_3px)]" />
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ ARBRE TECNOLÒGIC */}
      <section className="border-b border-line-2" style={{ background: "rgb(var(--bg-2))" }}>
        <div className={`${WRAP} py-28 lg:py-36`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 03</span><span className="label text-dim">{t("team.tech.kicker")}</span></div>
            <Split className="display mt-6 max-w-5xl text-[clamp(3.2rem,7.5vw,6.6rem)]">{rich(t("team.tech.title"))}</Split>
            <p className="mt-6 max-w-2xl text-lg text-dim">{t("team.tech.text")}</p>
          </Reveal>
          <div className="mt-16 hidden md:block"><TechMap /></div>
          <div className="mt-16 md:hidden"><TechTree /></div>
        </div>
      </section>

      {/* ------------------------------------------------ QUÈ HI HA DINS */}
      <section className="border-b border-line-2">
        <div className={`${WRAP} py-24`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 04</span><span className="label text-dim">{t("team.inside.kicker")}</span></div>
            <Split className="display mt-6 max-w-4xl text-[clamp(3rem,7vw,6rem)]">{rich(t("team.inside.title"))}</Split>
          </Reveal>
          <div className="mt-14"><BuiltExplorer /></div>
        </div>
      </section>

      {/* ------------------------------------------------ CRÈDITS + CONVIDAT */}
      <section style={{ background: "rgb(var(--bg-2))" }}>
        <div className={`${WRAP} grid gap-14 py-24 lg:grid-cols-[0.9fr_1.1fr]`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 05</span><span className="label text-dim">{t("team.credits.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3rem,6vw,5.2rem)]">{rich(t("team.credits.title"))}</Split>
            <dl className="mt-10">
              {CREDITS.map((n) => (
                <div key={n} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line-2 py-4 last:border-b">
                  <dt className="label text-dim">{t(`team.credits.r${n}`)}</dt>
                  <dd className="display text-2xl sm:text-3xl">{n === 5 ? t("team.credits.who5") : "Aniol"}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.1} className="self-center">
            <div className="hud border-2 border-dashed border-line-2 p-8 text-center sm:p-12">
              <p className="display text-8xl leading-none text-neon-violet blink">?</p>
              <p className="label mt-6 text-dim">{t("team.guest.kicker")}</p>
              <h3 className="display mt-3 text-5xl sm:text-6xl">{rich(t("team.guest.title"))}</h3>
              <p className="mx-auto mt-4 max-w-sm text-dim">{t("team.guest.text")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/contact" className="btn btn-primary">{t("team.writeMe")}</Link>
                <Link href="/games" className="btn">{t("team.guest.games")}</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}