"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";
import { PageHero } from "@/components/ui/PageHero";
import { Skeleton, Spinner } from "@/components/ui/Loaders";
import { ROUTES } from "@/lib/routes";

interface GMission {
  id: string; title: string; description: string; category: string; icon: string;
  target: number; rewardCoins: number; progress?: number; completed?: boolean; claimed?: boolean;
}
interface GResponse { missions: GMission[]; totals?: { total: number; claimed: number; claimable: number; coinsEarned: number; coinsAvailable: number } }
interface SMission {
  id: string; title: string; description: string; category: string; target: number; rewardCoins: number;
  rewardXp: number; trophy: string; titleReward?: string; completed: boolean; progress: number;
}
interface SResponse { level: number; xp: number; completedCount: number; totalMissions: number; unlockedTitles: string[]; missions: SMission[] }

const CATEGORIES: Record<string, string> = { all: "Totes", inicio: "Inici", jugar: "Jugar", comunidad: "Comunitat", tienda: "Botiga", progreso: "Progrés" }; // només els ids; els textos són a mi.cat.*

function Coin() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden>
      <circle cx="12" cy="12" r="10" fill="#ffb020" />
      <path d="M8.5 16.5v-9h2l3 5v-5h2v9h-2l-3-5v5z" fill="#2a1800" />
    </svg>
  );
}

function Card({
  icon, title, text, progress, target, coins, xp, extra, state, onClaim, busy,
}: {
  icon: string; title: string; text: string; progress: number; target: number; coins: number; xp?: number; extra?: string;
  state: "locked" | "claimable" | "claimed" | "done"; onClaim?: () => void; busy?: boolean;
}) {
  const { t, locale } = useLanguage();
  const pct = Math.min(100, Math.round((progress / Math.max(1, target)) * 100));
  const ring =
    state === "claimable" ? "border-neon-lime/70 shadow-[0_0_34px_rgb(var(--lime)/0.22)]"
    : state === "claimed" || state === "done" ? "border-neon-cyan/40"
    : "";
  return (
    <article className={`panel glow-card flex flex-col p-6 ${ring}`}>
      <div className="flex items-start gap-4">
        <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-line-2 bg-void/60 text-3xl ${state === "locked" ? "grayscale opacity-70" : ""}`}>{icon}</span>
        <div className="min-w-0">
          <h3 className="display text-[1.65rem] leading-tight">{title}</h3>
          <p className="mt-1 text-sm text-dim">{text}</p>
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-dim">
          <span>{t("mi.progress")}</span>
          <span className="tech text-fg">{progress.toLocaleString(locale)} / {target.toLocaleString(locale)}</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full transition-all duration-700 ${state === "locked" ? "bg-neon-violet" : "bg-neon-cyan"}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="tag tag-amber gap-1.5"><Coin /> {coins} NC</span>
        {!!xp && <span className="tag tag-violet">+{xp} XP</span>}
        {extra && <span className="tag tag-pink">{extra}</span>}
        <span className="ml-auto">
          {state === "claimable" && (
            <button type="button" onClick={onClaim} disabled={busy} className="btn btn-primary btn-sm">
              {busy ? <Spinner /> : t("mi.claim")}
            </button>
          )}
          {state === "claimed" && <span className="tag tag-lime">{t("mi.claimed")}</span>}
          {state === "done" && <span className="tag tag-lime">{t("mi.done")}</span>}
          {state === "locked" && <span className="tag">{t("mi.inProgress")}</span>}
        </span>
      </div>
    </article>
  );
}

export function MissionsView() {
  const { token, user, isLoading } = useAuth();
  const [tab, setTab] = useState<"general" | "santes">("general");
  const [category, setCategory] = useState("all");
  const [general, setGeneral] = useState<GResponse | null>(null);
  const [santes, setSantes] = useState<SResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { t: tx, locale } = useLanguage();
  const at = useAutoTranslate([
    ...(general?.missions ?? []).flatMap((m) => [m.title, m.description]),
    ...(santes?.missions ?? []).flatMap((m) => [m.title, m.description, m.titleReward]),
    ...(santes?.unlockedTitles ?? []),
  ]);

  const load = useCallback(async () => {
    setError(null);
    try {
      if (token) {
        const [g, s] = await Promise.all([
          api.get<GResponse>("/missions/me", { token }),
          api.get<SResponse>("/games/me/missions", { token }).catch(() => null),
        ]);
        setGeneral(g);
        setSantes(s);
      } else {
        setGeneral(await api.get<GResponse>("/missions"));
        setSantes(null);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tx("mi.errLoad"));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isLoading) return;
    setLoading(true);
    load();
  }, [isLoading, load]);

  async function claim(m: GMission) {
    if (!token) return;
    setBusyId(m.id);
    try {
      const res = await api.post<{ rewardCoins: number; title: string }>("/missions/claim", { id: m.id }, { token });
      setToast(`+${res.rewardCoins} Nexora Coins · ${res.title}`);
      window.dispatchEvent(new Event("nexora:wallet"));
      await load();
    } catch (e) {
      setToast(e instanceof ApiError ? e.message : tx("mi.errClaim"));
    } finally {
      setBusyId(null);
      window.setTimeout(() => setToast(null), 4200);
    }
  }

  const visible = useMemo(
    () => (general?.missions ?? []).filter((m) => category === "all" || m.category === category),
    [general, category],
  );
  const totals = general?.totals;

  return (
    <div>
      <PageHero kicker={tx("home.missions.kicker")} accent="lime" image="/games/image-songs/dragalio.webp" title={<span className="text-grad">{tx("missions")}</span>} text={tx("mi.heroText")}>
        {user && totals && (
          <>
            <span className="tag tag-lime !text-sm">{tx("mi.claimedOf", { claimed: totals.claimed, total: totals.total })}</span>
            <span className="tag tag-amber !text-sm"><Coin /> {tx("mi.earned", { n: totals.coinsEarned })}</span>
            {totals.claimable > 0 && <span className="tag tag-pink !text-sm">{tx("mi.toClaim", { n: totals.claimable, coins: totals.coinsAvailable })}</span>}
          </>
        )}
        {!user && !isLoading && <Link href={`${ROUTES.login}?next=/missions`} className="btn btn-primary">{tx("mi.loginSave")}</Link>}
      </PageHero>

      <section className="mx-auto max-w-[1800px] px-5 py-12 sm:px-10 xl:px-16">
        <div className="flex flex-wrap items-center gap-3">
          {(["general", "santes"] as const).map((id) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`btn ${tab === id ? "btn-primary" : ""}`}>{tx(`mi.tab.${id}`)}</button>
          ))}
          {tab === "general" && (
            <div className="ml-auto flex flex-wrap gap-2">
              {Object.keys(CATEGORIES).map((id) => (
                <button key={id} type="button" onClick={() => setCategory(id)} className={`tag cursor-pointer !px-3.5 !py-1.5 transition ${category === id ? "tag-cyan" : "hover:border-neon-cyan/50"}`}>{tx(`mi.cat.${id}`)}</button>
              ))}
            </div>
          )}
        </div>

        {error && <p role="alert" className="mt-8 rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 font-semibold text-neon-pink">{error}</p>}

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}</div>
        ) : tab === "general" ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((m) => (
              <Card
                key={m.id}
                icon={m.icon}
                title={at(m.title)}
                text={at(m.description)}
                progress={user ? m.progress ?? 0 : 0}
                target={m.target}
                coins={m.rewardCoins}
                state={!user ? "locked" : m.claimed ? "claimed" : m.completed ? "claimable" : "locked"}
                busy={busyId === m.id}
                onClaim={() => claim(m)}
              />
            ))}
          </div>
        ) : !user ? (
          <div className="panel mt-8 p-10 text-center">
            <p className="display text-4xl">{tx("mi.santes.title")}</p>
            <p className="mx-auto mt-3 max-w-md text-dim">{tx("mi.santes.text")}</p>
            <Link href={`${ROUTES.login}?next=/missions`} className="btn btn-primary mt-6">{tx("req.login")}</Link>
          </div>
        ) : santes ? (
          <>
            <div className="panel mt-8 flex flex-wrap items-center gap-6 p-6">
              <span className="tech text-5xl text-neon-cyan">NV {santes.level}</span>
              <div>
                <p className="label">{tx("mi.xp")}</p>
                <p className="tech text-2xl">{santes.xp.toLocaleString(locale)} XP</p>
              </div>
              <div>
                <p className="label">{tx("missions")}</p>
                <p className="tech text-2xl">{santes.completedCount} / {santes.totalMissions}</p>
              </div>
              {santes.unlockedTitles.length > 0 && (
                <div className="flex flex-wrap gap-2">{santes.unlockedTitles.map((tt) => <span key={tt} className="tag tag-violet">🏷 {at(tt)}</span>)}</div>
              )}
              <Link href={ROUTES.santesTiles} className="btn btn-cyan btn-sm ml-auto">{tx("common.playSantes")}</Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {santes.missions.map((m) => (
                <Card key={m.id} icon={m.trophy} title={at(m.title)} text={at(m.description)} progress={m.progress} target={m.target} coins={m.rewardCoins} xp={m.rewardXp} extra={m.titleReward ? at(m.titleReward) : undefined} state={m.completed ? "done" : "locked"} />
              ))}
            </div>
            <p className="mt-6 text-sm text-dim">{tx("mi.santes.note")}</p>
          </>
        ) : null}
      </section>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl border border-neon-lime/60 bg-void/95 px-6 py-3 font-bold text-neon-lime shadow-[0_0_40px_rgb(var(--lime)/0.3)]">
          {toast}
        </div>
      )}
    </div>
  );
}