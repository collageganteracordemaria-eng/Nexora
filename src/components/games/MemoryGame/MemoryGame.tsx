"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const PAIRS = 6;

function shuffled() {
  return [...Array(PAIRS).keys(), ...Array(PAIRS).keys()].sort(() => Math.random() - 0.5);
}

/** Seis figuras de neón, una por pareja. */
const GLYPH_COLORS = ["#ff3d8b", "#22d3ee", "#ffb020", "#b6f23c", "#8b5cf6", "#ff6a3d"];
function Glyph({ i }: { i: number }) {
  const c = GLYPH_COLORS[i % GLYPH_COLORS.length];
  const s = { stroke: c, strokeWidth: 4, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg viewBox="0 0 64 64" className="h-3/5 w-3/5" style={{ filter: `drop-shadow(0 0 7px ${c})` }} aria-hidden>
      {i === 0 && <circle cx="32" cy="32" r="21" {...s} />}
      {i === 1 && <rect x="12" y="12" width="40" height="40" rx="5" {...s} />}
      {i === 2 && <path d="M32 9L56 53H8z" {...s} />}
      {i === 3 && <path d="M32 7l7 17 18 2-14 12 5 18-16-10-16 10 5-18L7 26l18-2z" {...s} />}
      {i === 4 && <path d="M32 7l23 25-23 25L9 32z" {...s} />}
      {i === 5 && <path d="M25 8h14v17h17v14H39v17H25V39H8V25h17z" {...s} />}
      <circle cx="32" cy="32" r="3.5" fill={c} />
    </svg>
  );
}

export function MemoryGame() {
  const [cards, setCards] = useState<number[]>(shuffled);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState(false);
  const { token } = useAuth();

  // cronómetro en vivo mientras dura la partida
  useEffect(() => {
    if (!startedAt || saved) return;
    const id = setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt, saved]);

  useEffect(() => {
    if (!startedAt || matched.length !== cards.length || saved) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setElapsed(seconds);
    setSaved(true);
    void api
      .post("/games/sessions", { gameSlug: "memory", score: Math.max(100, 1200 - seconds * 10), durationMs: seconds * 1000, metadata: { pairs: PAIRS } }, { token })
      .catch(() => undefined);
  }, [matched, cards.length, startedAt, saved, token]);

  function reveal(index: number) {
    if (open.length >= 2 || open.includes(index) || matched.includes(index) || saved) return;
    if (!startedAt) setStartedAt(Date.now());
    const next = [...open, index];
    setOpen(next);
    if (next.length === 2) {
      if (cards[next[0]] === cards[next[1]]) setMatched((m) => [...m, ...next]);
      window.setTimeout(() => setOpen([]), 650);
    }
  }

  function reset() {
    setCards(shuffled());
    setOpen([]);
    setMatched([]);
    setStartedAt(null);
    setElapsed(0);
    setSaved(false);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-dim">Parelles</p>
          <p className="tech text-4xl tabular-nums text-neon-cyan">{matched.length / 2}<span className="text-dim"> / {PAIRS}</span></p>
        </div>
        <div>
          <p className="label text-dim">Temps</p>
          <p className="tech text-4xl tabular-nums text-neon-lime">{elapsed}s</p>
        </div>
        <button onClick={reset} className="btn btn-sm">Reiniciar</button>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {cards.map((symbol, index) => {
          const shown = open.includes(index) || matched.includes(index);
          const done = matched.includes(index);
          return (
            <button
              key={index}
              onClick={() => reveal(index)}
              aria-label={shown ? `Carta ${symbol + 1}` : "Carta amagada"}
              className={`grid aspect-[3/4] place-items-center rounded-xl border transition duration-200 ${
                shown ? (done ? "border-neon-lime/70 bg-neon-lime/10 shadow-[0_0_26px_rgb(var(--lime)/0.35)]" : "border-neon-cyan/70 bg-panel2 shadow-[0_0_24px_rgb(var(--cyan)/0.3)]") : "border-line-2 bg-panel hover:-translate-y-1 hover:border-neon-violet/70 hover:shadow-[0_0_24px_rgb(var(--violet)/0.35)]"
              }`}
            >
              {shown ? (
                <Glyph i={symbol} />
              ) : (
                <span aria-hidden className="grid h-[78%] w-[78%] place-items-center rounded-lg border border-neon-violet/40 bg-neon-violet/[0.06]">
                  <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" style={{ filter: "drop-shadow(0 0 6px #8b5cf6)" }}><path d="M12 3l8 9-8 9-8-9z" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinejoin="round" /></svg>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {saved && (
        <div className="panel panel-glow mt-8 p-6 text-center" style={{ animation: "pop-in 0.4s ease-out" }}>
          <p className="display text-4xl text-grad">Nivell completat!</p>
          <p className="mt-2 text-dim">Has trigat {elapsed}s. El resultat {token ? "s'ha enviat al teu perfil" : "s'ha jugat com a convidat"}.</p>
          <button onClick={reset} className="btn btn-primary mt-5">Tornar a jugar</button>
        </div>
      )}
    </div>
  );
}
