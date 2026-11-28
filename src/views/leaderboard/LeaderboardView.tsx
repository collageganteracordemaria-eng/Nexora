"use client";

import Link from "next/link";
import { LeaderboardTable } from "@/components/home/HomeLeaderboard";
import { useLanguage } from "@/context/LanguageContext";

export function LeaderboardView() {
  const { t } = useLanguage();
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/games/image-songs/fogonades.webp" alt="" className="h-full w-full object-cover opacity-[0.2]" />
          <div className="absolute inset-0 bg-gradient-to-b from-void/60 to-void" />
          <div className="absolute inset-0 bg-[radial-gradient(800px_360px_at_50%_0%,rgb(var(--amber)/0.2),transparent_70%)]" />
        </div>
        <div className="mx-auto max-w-[1100px] px-5 pb-14 pt-16 text-center sm:px-8">
          <p className="kicker justify-center">Santes Tiles · Global</p>
          <h1 className="display mt-3 text-[clamp(3.6rem,11vw,8.5rem)]"><span className="text-grad">{t("leaderboard")}</span></h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-dim">{t("lbpage.text")}</p>
        </div>
      </section>
      <section className="mx-auto max-w-[1100px] px-5 py-12 sm:px-8">
        <LeaderboardTable />
        <div className="mt-10 text-center">
          <Link href="/games/santes-tiles" className="btn btn-primary text-xl">{t("common.playSantes")}</Link>
        </div>
      </section>
    </div>
  );
}