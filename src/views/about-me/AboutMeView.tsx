"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";
import { Reveal } from "@/components/ui/Reveal";
import { PixelIcon, type PixelIconName } from "@/components/ui/PixelIcon";
import { Split, ScrollWords, CountUp, TypeCode } from "@/components/ui/Motion";

const WRAP = "mx-auto w-full max-w-[1440px] px-5 sm:px-10";

/* [clau de l'etiqueta, valor o clau del valor (si comença per "@")] */
const SHEET: ReadonlyArray<[string, string]> = [
  ["nom", "Aniol"],
  ["ofici", "@ofici"],
  ["ciutat", "Mataró"],
  ["formacio", "DAW · Escola Pia"],
  ["idiomes", "@idiomes"],
  ["projecte", "NEXORA"],
];

const FLOW: ReadonlyArray<{ icon: PixelIconName }> = [
  { icon: "key" }, { icon: "pad" }, { icon: "star" }, { icon: "trophy" }, { icon: "coin" },
];

const QUESTS = [true, true, false, false, false] as const; // fet / pendent
const FAQ = [1, 2, 3, 4] as const;

export function AboutMeView() {
  const { t } = useLanguage();
  return (
    <main className="overflow-x-clip">
      {/* ------------------------------------------------ PORTADA: fitxa de personatge */}
      <section className="relative border-b border-line-2">
        <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto grid max-w-[1280px] grid-cols-4 px-5 sm:px-10">
          {[0, 1, 2, 3].map((i) => <span key={i} className={`border-l border-line ${i === 3 ? "border-r" : ""}`} />)}
        </div>
        <div className={`${WRAP} relative grid items-end gap-14 pb-20 pt-10 lg:grid-cols-[1.3fr_0.7fr] lg:pb-28`}>
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between border-b border-line-2 pb-3">
              <span className="label text-dim">{t("aboutMe")}</span>
              <span className="label text-dim">{t("splash.place")}</span>
            </div>
          </div>
          <div>
            <p className="eyebrow">{t("me.eyebrow")}</p>
            <Split as="h1" className="display mt-6 text-[clamp(5rem,15vw,14rem)] leading-[0.84]">
              {rich(t("me.title"))}
            </Split>
            <p className="mt-9 max-w-xl text-xl text-dim sm:text-2xl">
              {t("me.text")}
            </p>
          </div>
          <Reveal>
            <dl className="hud border-2 border-fg/90 bg-panel">
              <div className="border-b border-line-2 px-5 py-3"><span className="label text-neon-violet">{t("me.sheet.title")}</span></div>
              {SHEET.map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3 border-b border-line-2 px-5 py-3 last:border-b-0">
                  <dt className="label shrink-0 text-dim">{t(`me.sheet.${k}`)}</dt>
                  <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-line-2" />
                  <dd className="text-right font-semibold">{v.startsWith("@") ? t(`me.sheet.v.${v.slice(1)}`) : v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ MANIFEST */}
      <section style={{ background: "rgb(var(--bg-2))" }} className="border-b border-line-2">
        <div className={`${WRAP} py-32 lg:py-44`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 01</span><span className="label text-dim">{t("me.manifest.kicker")}</span></div>
            <ScrollWords
              className="display mt-10 max-w-6xl text-[clamp(3rem,8vw,7.6rem)] leading-[0.98]"
              text={t("me.manifest.text")}
            />
          </Reveal>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <Reveal delay={0.05}>
              <p className="text-[1.2rem] leading-[1.85] text-fg/75">
                {t("me.manifest.p1")}
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="text-[1.2rem] leading-[1.85] text-fg/75">
                {t("me.manifest.p2")}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CIFRES */}
      <section className="border-b border-line-2">
        <div className={`${WRAP} grid grid-cols-2 lg:grid-cols-4`}>
          {[[10, "", t("me.fig.songs")], [4, "", t("me.fig.lanes")], [3, "", t("me.fig.games")], [0, " €", t("me.fig.free")]].map(([n, suffix, label], i) => (
            <Reveal key={label as string} delay={0.08 * i} className={`py-14 text-center ${i > 0 ? "lg:border-l lg:border-line-2" : ""} ${i % 2 === 1 ? "border-l border-line-2 lg:border-l" : ""} ${i > 1 ? "border-t border-line-2 lg:border-t-0" : ""}`}>
              <p className="display text-[clamp(4rem,9vw,8rem)] leading-none text-neon-violet"><CountUp to={n as number} suffix={suffix as string} /></p>
              <p className="label mt-3 text-dim">{label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ COM FUNCIONA: recorregut del jugador */}
      <section className="border-b border-line-2">
        <div className={`${WRAP} py-32 lg:py-44`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 02</span><span className="label text-dim">{t("me.how.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3.4rem,8.4vw,7.6rem)]">{rich(t("me.how.title"))}</Split>
          </Reveal>
          <ol className="mt-14 grid gap-4 md:grid-cols-5">
            {FLOW.map((step, i) => (
              <Reveal as="li" key={step.icon} delay={0.1 * i} variant="scale" className="relative">
                <div className="hud h-full min-h-[270px] border border-line-2 bg-panel p-7 transition duration-200 hover:-translate-y-1 hover:border-neon-violet">
                  <div className="flex items-center justify-between">
                    <PixelIcon name={step.icon} className="h-16 w-16" />
                    <span className="label text-dim">0{i + 1}</span>
                  </div>
                  <h3 className="display mt-10 text-[2.1rem]">{t(`me.flow.${i + 1}.title`)}</h3>
                  <p className="mt-3 text-dim">{t(`me.flow.${i + 1}.text`)}</p>
                </div>
                {i < FLOW.length - 1 && <span aria-hidden className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 font-display text-2xl text-neon-violet md:block">▸</span>}
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------ DINS DEL MOTOR */}
      <section style={{ background: "rgb(var(--bg-2))" }} className="border-b border-line-2">
        <div className={`${WRAP} grid items-center gap-14 py-32 lg:py-44 lg:grid-cols-[0.9fr_1.1fr]`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 03</span><span className="label text-dim">{t("me.engine.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3.2rem,7.2vw,6.4rem)]">{rich(t("me.engine.title"))}</Split>
            <ul className="mt-8 space-y-5 text-fg/75">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex gap-4">
                  <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 bg-neon-violet" />
                  <p><b className="text-fg">{t(`me.engine.${n}.title`)}.</b> {t(`me.engine.${n}.text`)}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="hud border-2 border-fg/90 bg-void">
              <div className="flex items-center gap-2 border-b border-line-2 px-4 py-2.5">
                {["bg-neon-violet", "bg-neon-amber", "bg-neon-lime"].map((c) => <span key={c} className={`h-2.5 w-2.5 ${c}`} />)}
                <span className="label ml-3 text-dim">{t("me.code.file")}</span>
              </div>
              <div className="p-6">
                <TypeCode
                  className="overflow-x-auto font-mono text-[0.86rem] leading-[1.9] text-fg/85"
                  code={`// ${t("me.code.c1")}
const t = audio.currentTime;       // ${t("me.code.c2")}
const d = Math.abs(note.time - t); // ${t("me.code.c3")}

if (d <= 0.07) return "PERFECT";
if (d <= 0.14) return "GREAT";
return "MISS";`}
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ QUÈ VÉ ARA: registre de missions */}
      <section className="border-b border-line-2">
        <div className={`${WRAP} grid gap-14 py-32 lg:py-44 lg:grid-cols-[0.8fr_1.2fr]`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 04</span><span className="label text-dim">{t("me.quests.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3.2rem,7.2vw,6.4rem)]">{rich(t("me.quests.title"))}</Split>
            <p className="mt-6 max-w-sm text-dim">{t("me.quests.text")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul>
              {QUESTS.map((done, i) => (
                <li key={i} className="flex gap-6 border-t border-line-2 py-8 last:border-b">
                  <span aria-hidden className={`mt-1 grid h-7 w-7 shrink-0 place-items-center border-2 font-display text-lg ${done ? "border-neon-violet bg-neon-violet text-white" : "border-line-2 text-transparent"}`}>✓</span>
                  <div>
                    <h3 className={`display text-4xl sm:text-5xl ${done ? "" : "text-fg/80"}`}>{t(`me.quests.${i + 1}.title`)}</h3>
                    <p className="mt-2 text-lg text-dim">{t(`me.quests.${i + 1}.text`)}</p>
                  </div>
                  <span className={`tag ml-auto h-fit shrink-0 ${done ? "tag-violet" : ""}`}>{done ? t("me.quests.done") : t("me.quests.pending")}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ PREGUNTES */}
      <section style={{ background: "rgb(var(--bg-2))" }} className="border-b border-line-2">
        <div className={`${WRAP} grid gap-14 py-32 lg:py-44 lg:grid-cols-[0.8fr_1.2fr]`}>
          <Reveal>
            <div className="rule flex items-center justify-between pt-3"><span className="label text-neon-violet">▸ {t("home.level")} 05</span><span className="label text-dim">{t("me.faq.kicker")}</span></div>
            <Split className="display mt-6 text-[clamp(3.2rem,7.2vw,6.4rem)]">{rich(t("me.faq.title"))}</Split>
          </Reveal>
          <Reveal delay={0.1}>
            <div>
              {FAQ.map((n) => (
                <details key={n} className="group border-t border-line-2 py-7 last:border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 [&::-webkit-details-marker]:hidden">
                    <span className="display text-3xl sm:text-4xl">{t(`me.faq.${n}.q`)}</span>
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center border border-line-2 font-display text-xl transition group-open:rotate-45 group-open:border-neon-violet group-open:text-neon-violet">+</span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-lg text-dim">{t(`me.faq.${n}.a`)}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------ CTA */}
      <section>
        <div className={`${WRAP} py-40 text-center`}>
          <Reveal>
            <p className="eyebrow justify-center">{t("me.cta.eyebrow")}</p>
            <Split className="display mt-6 text-[clamp(4rem,12vw,11rem)] leading-[0.88]">{rich(t("me.cta.title"), (x, k) => <span key={k} className="text-neon-violet">{x}</span>)}</Split>
            <div className="mt-10 flex flex-wrap justify-center gap-5">
              <Link href="/contact" className="btn btn-primary text-xl">{t("home.maker.talk")}</Link>
              <Link href="/team" className="btn text-xl">{t("me.cta.team")}</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}