"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";

const VOICES = [{ name: "Laia R." }, { name: "Marc V." }, { name: "Júlia P." }, { name: "Arnau M." }];

export function CommunityVoices() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const voice = { ...VOICES[active], quote: t(`voices.${active + 1}.quote`), detail: t(`voices.${active + 1}.detail`), tag: t(`voices.${active + 1}.tag`) };
  const move = (delta: number) => setActive((current) => (current + delta + VOICES.length) % VOICES.length);

  return (
    <section className="relative overflow-hidden border-b border-line-2 bg-[#101014]">
      <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-neon-violet/20 [box-shadow:0_0_0_45px_rgb(var(--violet)/0.025),0_0_0_90px_rgb(var(--violet)/0.02)]" />
      <div className="relative mx-auto max-w-[1800px] px-5 py-24 sm:px-10 lg:py-32 xl:px-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker">{t("voices.kicker")}</p>
            <h2 className="display mt-4 text-[clamp(3rem,7.5vw,6.5rem)]">{rich(t("voices.title"))}</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-dim">{t("voices.disclaimer")}</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.36fr]">
          <div className="relative flex min-h-[330px] flex-col justify-between border border-white/15 bg-white/[0.035] p-7 sm:p-12">
            <span className="display text-7xl leading-none text-neon-violet sm:text-8xl" aria-hidden>“</span>
            <blockquote key={active} className="fade-up display max-w-5xl text-[clamp(1.8rem,4.3vw,4rem)] leading-[1.08] normal-case tracking-normal">
              {voice.quote}
            </blockquote>
            <div className="mt-10 flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-6">
              <div><p className="tech text-xl">{voice.name}</p><p className="label mt-1 text-dim">{voice.detail}</p></div>
              <span className="tag tag-violet">{voice.tag}</span>
            </div>
          </div>
          <div className="flex flex-row items-center justify-between gap-4 border border-white/10 bg-white/[0.025] p-6 lg:flex-col lg:items-stretch lg:justify-between lg:p-8">
            <div><p className="label text-dim">{t("voices.illustrative")}</p><p className="tech mt-2 text-5xl text-neon-violet">0{active + 1}<span className="text-xl text-dim"> / 0{VOICES.length}</span></p></div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => move(-1)} aria-label={t("voices.prev")} className="grid h-12 w-12 place-items-center border border-white/20 text-2xl transition hover:border-neon-violet hover:text-neon-violet">‹</button>
              <button type="button" onClick={() => move(1)} aria-label={t("voices.next")} className="grid h-12 w-12 place-items-center border border-white/20 text-2xl transition hover:border-neon-violet hover:text-neon-violet">›</button>
            </div>
            <div className="flex gap-2 lg:mt-5">
              {VOICES.map((item, index) => <button key={item.name} type="button" onClick={() => setActive(index)} aria-label={t("voices.view", { n: index + 1 })} aria-current={index === active} className={`h-1.5 transition-all ${index === active ? "w-10 bg-neon-violet" : "w-4 bg-white/25 hover:bg-white/50"}`} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}