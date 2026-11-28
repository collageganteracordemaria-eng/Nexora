"use client";

import { useEffect, useState } from "react";
import { BootLoader } from "@/components/ui/Boot";

/** Cuatro carriles que suben y bajan a saltos de compás: el lenguaje visual de Santes Tiles. */
export function LaneLoader({ large = false, className = "" }: { large?: boolean; className?: string }) {
  return (
    <span className={`lanes ${large ? "lanes-lg" : ""} ${className}`} aria-hidden>
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

/** Indicador de carga compacto (se mantiene el nombre por compatibilidad con otros componentes). */
export function Reactor({ small = false }: { small?: boolean }) {
  return <LaneLoader large={!small} />;
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span className={`spinner ${className}`} aria-hidden />;
}

export function LoadBar({ progress, className = "" }: { progress?: number; className?: string }) {
  const determinate = typeof progress === "number";
  return (
    <div
      className={`loadbar ${determinate ? "" : "loadbar-indeterminate"} ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={determinate ? Math.round(progress) : undefined}
    >
      <div className="loadbar-fill" style={determinate ? ({ "--p": `${Math.max(0, Math.min(100, progress))}%` } as React.CSSProperties) : undefined} />
    </div>
  );
}

const LANE_COLORS = ["255 46 64", "232 228 218", "226 178 82", "255 112 138"];
// Duración / retraso de cada nota (fijos: nada aleatorio, no rompe la hidratación)
const NOTE_TIMING: Array<Array<[number, number]>> = [
  [[1.9, 0], [1.9, 0.95]],
  [[1.6, 0.4], [1.6, 1.2]],
  [[2.1, 0.8], [2.1, 1.85]],
  [[1.75, 0.15], [1.75, 1.05]],
];

/** Notas de ritmo cayendo por 4 carriles (decoración de pantallas de carga). */
export function FallingLanes() {
  return (
    <div className="fallers" aria-hidden>
      {LANE_COLORS.map((c, lane) => (
        <div className="lc" key={c}>
          {NOTE_TIMING[lane].map(([d, delay], i) => (
            <i key={i} style={{ "--c": c, "--d": `${d}s`, "--delay": `${delay}s` } as React.CSSProperties} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Fondo común de las pantallas de carga de juegos: notas cayendo, sin rejillas ni brillos. */
export function ArcadeBackdrop({ notes = true }: { notes?: boolean }) {
  return notes ? <FallingLanes /> : null;
}

/** Bloque de carga para contenido que llega por red (perfil, cartera, clasificación...). */
export function PageLoader({ label = "Carregant…", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`relative flex min-h-[52vh] items-center justify-center overflow-hidden px-6 text-center ${className}`}>
      <BootLoader label={label} />
    </div>
  );
}

const TIPS = [
  "Prem la tecla just quan la nota toca la línia.",
  "Les notes llargues s'aguanten fins al final.",
  "Encadena combos per multiplicar la puntuació.",
  "Els rècords es guarden al teu compte NEXORA.",
];

/** Pantalla de carga de un juego mientras baja su JavaScript. */
export function GameLoader({ title = "el joc" }: { title?: string }) {
  const [progress, setProgress] = useState(6);
  const [tip, setTip] = useState(0);

  useEffect(() => {
    const bar = setInterval(() => setProgress((p) => (p >= 92 ? p : p + Math.max(0.6, (92 - p) * 0.09))), 120);
    const tips = setInterval(() => setTip((t) => (t + 1) % TIPS.length), 2400);
    return () => {
      clearInterval(bar);
      clearInterval(tips);
    };
  }, []);

  return (
    <div className="relative flex h-full min-h-[420px] w-full flex-col items-center justify-center gap-2 overflow-hidden bg-void px-6 text-center">
      <ArcadeBackdrop />
      <div className="relative z-10 flex flex-col items-center border border-line-2 bg-void px-6 py-4">
        <p className="label text-neon-violet">Carregant {title}</p>
        <BootLoader progress={progress} />
        <p className="tech -mt-2 text-lg">{Math.round(progress)}<small className="text-neon-violet">%</small></p>
        <p className="mt-2 min-h-[1.5rem] max-w-xs text-sm text-dim">{TIPS[tip]}</p>
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden />;
}
