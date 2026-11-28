"use client";

import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

const SAMPLE = [
  ["🎮", "40"],
  ["🧭", "120"],
  ["💬", "50"],
  ["👑", "800"],
] as const;

export function MissionsTeaser() {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden border-y border-line bg-void/50">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(800px_400px_at_100%_0%,rgb(var(--lime)/0.12),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1800px] items-center gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] xl:px-16">
        <div>
          <p className="kicker">{t("home.missions.kicker")}</p>
          <h2 className="display mt-3 text-[clamp(2.8rem,7vw,5.4rem)]"><span className="text-grad">{t("home.missions.title")}</span></h2>
          <p className="mt-5 max-w-md text-lg text-dim">{t("home.missions.text")}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={ROUTES.missions} className="btn btn-primary">{t("home.missions.view")}</Link>
            <Link href={ROUTES.shop} className="btn">{t("home.missions.spend")}</Link>
          </div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {SAMPLE.map(([icon, coins], i) => (
            <li key={icon} className="panel glow-card flex gap-4 p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line-2 bg-void/60 text-3xl">{icon}</span>
              <div>
                <h3 className="display text-2xl">{t(`home.missions.m${i + 1}.title`)}</h3>
                <p className="mt-1 text-sm text-dim">{t(`home.missions.m${i + 1}.text`)}</p>
                <span className="tag tag-amber mt-3">+{coins} NC</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}