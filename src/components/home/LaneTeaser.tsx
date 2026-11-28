"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const KEYS = ["A", "S", "D", "W"];
const NOTE_COLORS = ["139 92 246", "34 211 238", "255 61 139", "182 242 60"];
const FALL_MS = 2100; // tiempo que tarda una nota en recorrer todo el carril
const FIELD_H = 380; // alto del campo de juego (px)
const HIT_Y = 312; // posición (px) de la línea de impacto
const NOTE_H = 30;
const T_HIT = (FALL_MS * (HIT_Y + NOTE_H)) / (FIELD_H + NOTE_H);
const WINDOW_MS = 190;

type Note = { id: number; lane: number; born: number; hit: boolean };
type Feedback = { id: number; text: string; lane: number };

export function LaneTeaser() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [pressed, setPressed] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<Note[]>([]);
  const idRef = useRef(0);
  const lastLane = useRef(-1);
  const comboRef = useRef(0);

  const setNotesBoth = (next: Note[]) => {
    notesRef.current = next;
    setNotes(next);
  };

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Genera notas y limpia las que ya pasaron, solo mientras el bloque se ve en pantalla.
  useEffect(() => {
    if (!active || reduced) return;
    const spawn = setInterval(() => {
      let lane = Math.floor(Math.random() * 4);
      if (lane === lastLane.current) lane = (lane + 1 + Math.floor(Math.random() * 3)) % 4;
      lastLane.current = lane;
      const note: Note = { id: ++idRef.current, lane, born: performance.now(), hit: false };
      setNotesBoth([...notesRef.current, note]);
    }, 640);
    const sweep = setInterval(() => {
      const now = performance.now();
      const alive = notesRef.current.filter((n) => now - n.born < FALL_MS + 80);
      const missed = notesRef.current.some((n) => !n.hit && now - n.born >= T_HIT + WINDOW_MS && now - n.born < T_HIT + WINDOW_MS + 260);
      if (missed && comboRef.current !== 0) {
        comboRef.current = 0;
        setCombo(0);
      }
      if (alive.length !== notesRef.current.length) setNotesBoth(alive);
    }, 250);
    return () => {
      clearInterval(spawn);
      clearInterval(sweep);
    };
  }, [active, reduced]);

  const press = useCallback((lane: number) => {
    setPressed(lane);
    setTimeout(() => setPressed((p) => (p === lane ? null : p)), 110);
    const now = performance.now();
    const candidate = notesRef.current
      .filter((n) => n.lane === lane && !n.hit && Math.abs(now - n.born - T_HIT) <= WINDOW_MS)
      .sort((a, b) => Math.abs(now - a.born - T_HIT) - Math.abs(now - b.born - T_HIT))[0];
    if (!candidate) {
      comboRef.current = 0;
      setCombo(0);
      return;
    }
    const offset = Math.abs(now - candidate.born - T_HIT);
    setNotesBoth(notesRef.current.map((n) => (n.id === candidate.id ? { ...n, hit: true } : n)));
    comboRef.current += 1;
    setCombo(comboRef.current);
    setBest((b) => Math.max(b, comboRef.current));
    setFeedback({ id: candidate.id, text: offset < 70 ? "Perfecte!" : "Bé!", lane });
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      const lane = KEYS.indexOf(e.key.toUpperCase());
      if (lane >= 0) press(lane);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, press]);

  return (
    <div ref={rootRef} className="mx-auto w-full max-w-[430px]">
      <div className="mb-3 flex items-center justify-between">
        <span className="label text-neon-cyan">Prova-ho · A S D W o toca</span>
        <span className="tech text-xl tabular-nums text-neon-lime">
          x{combo} <span className="text-dim">/ x{best}</span>
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-neon-violet/50 bg-void shadow-[0_0_50px_rgb(var(--violet)/0.28)]" style={{ height: FIELD_H }} aria-label="Mini Santes Tiles" role="group">
        <div className="absolute inset-0 grid grid-cols-4">
          {KEYS.map((k, lane) => (
            <button
              key={k}
              type="button"
              tabIndex={-1}
              aria-label={`Carril ${k}`}
              onPointerDown={(e) => {
                e.preventDefault();
                press(lane);
              }}
              className={`relative border-r border-white/10 last:border-r-0 transition-colors ${pressed === lane ? "bg-white/15" : ""}`}
            />
          ))}
        </div>

        {notes.map((n) => (
          <span
            key={n.id}
            className={`pointer-events-none absolute rounded-md ${n.hit ? "opacity-0 transition-opacity duration-200" : ""}`}
            style={{
              left: `calc(${n.lane * 25}% + 6px)`,
              width: "calc(25% - 12px)",
              height: NOTE_H,
              top: -NOTE_H,
              background: `rgb(${NOTE_COLORS[n.lane]})`,
              boxShadow: `0 0 18px rgb(${NOTE_COLORS[n.lane]} / 0.85), inset 0 0 6px rgb(255 255 255 / 0.7)`,
              ["--fall" as string]: `${FIELD_H + NOTE_H}px`,
              animation: `fall ${FALL_MS}ms linear forwards`,
            }}
          />
        ))}

        <div className="pointer-events-none absolute inset-x-0 h-[3px] bg-white shadow-[0_0_16px_#fff,0_0_30px_rgb(var(--cyan))]" style={{ top: HIT_Y + NOTE_H / 2 }} />

        {feedback && (
          <span
            key={feedback.id}
            className="display pointer-events-none absolute text-3xl text-neon-lime drop-shadow-[0_0_10px_rgb(var(--lime))]"
            style={{ left: `${feedback.lane * 25 + 12.5}%`, top: HIT_Y - 44, transform: "translateX(-50%)", animation: "float-up 0.7s ease-out forwards" }}
          >
            {feedback.text}
          </span>
        )}

        {reduced && (
          <p className="absolute inset-x-0 bottom-6 px-6 text-center text-sm text-dim">
            Tens activat «reduir moviment»: aquesta demo animada està en pausa. Entra al joc per jugar-hi de debò.
          </p>
        )}
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {KEYS.map((k, lane) => (
          <button
            key={k}
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => {
              e.preventDefault();
              press(lane);
            }}
            className={`display h-12 border text-2xl transition ${
              pressed === lane ? "translate-y-[2px] border-neon-violet bg-neon-violet text-white" : "border-line-2 bg-panel text-fg hover:border-neon-violet/60"
            }`}
            aria-label={`Tecla ${k}`}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
