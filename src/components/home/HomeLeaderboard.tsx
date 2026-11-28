"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/Loaders";
import { useLanguage } from "@/context/LanguageContext";

export type LeaderRow = { _id: string; userId: { _id: string; name: string } | null; bestScore: number; maxCombo: number; gamesPlayed: number };

const MEDAL = [
  "bg-neon-amber text-[#2a1800]",
  "bg-[#c8ccd8] text-[#14152a]",
  "bg-[#d98650] text-[#2a1000]",
];

export function useLeaderboard() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api.get<LeaderRow[]>("/games/leaderboard", { token })
      .then((data) => alive && setRows(data))
      .catch((e) => alive && setError(e instanceof Error ? e.message : t("lb.error")));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return { rows, error };
}

/** Tabla de clasificación global. `limit` recorta las filas (portada); sin límite se ven todas. */
export function LeaderboardTable({ limit }: { limit?: number }) {
  const { user } = useAuth();
  const { t, locale } = useLanguage();
  const { rows, error } = useLeaderboard();

  if (error) {
    return <p role="alert" className="rounded-xl border border-neon-pink/40 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{error}</p>;
  }
  if (!rows) {
    return (
      <div className="space-y-3" role="status" aria-label={t("lb.loading")}>
        {Array.from({ length: limit ?? 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="panel p-10 text-center">
        <p className="display text-3xl">{t("lb.emptyTitle")}</p>
        <p className="mt-2 text-dim">{t("lb.emptyText")}</p>
        <Link href="/games/santes-tiles" className="btn btn-primary mt-6">{t("common.playNow")}</Link>
      </div>
    );
  }

  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <ol className="space-y-2.5">
      {shown.map((row, i) => {
        const me = row.userId?._id && row.userId._id === user?.id;
        return (
          <li
            key={row._id}
            className={`grid grid-cols-[3rem_1fr_auto] items-center gap-4 rounded-xl border px-4 py-3 transition sm:grid-cols-[3.5rem_1fr_9rem_6rem] ${
              me ? "border-neon-cyan/60 bg-neon-cyan/10" : i === 0 ? "border-neon-amber/50 bg-neon-amber/[0.07]" : "border-line bg-panel/70 hover:border-neon-violet/50"
            }`}
          >
            <span className={`display grid h-10 w-10 place-items-center text-xl ${i < 3 ? MEDAL[i] : "bg-white/5 text-dim"}`}>{i + 1}</span>
            <span className="truncate font-display text-xl font-bold uppercase tracking-wide">
              {row.userId?.name ?? t("lb.player")}
              {me ? <span className="tag tag-cyan ml-2 align-middle">{t("lb.you")}</span> : null}
            </span>
            <span className="tech text-right text-lg text-neon-lime">{row.bestScore.toLocaleString(locale)}</span>
            <span className="hidden text-right text-sm text-dim sm:block">{t("lb.combo")} ×{row.maxCombo}</span>
          </li>
        );
      })}
    </ol>
  );
}