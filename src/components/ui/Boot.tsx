"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";

const LETTERS = [
  { ch: "N", c: "255 46 64" },
  { ch: "E", c: "232 228 218" },
  { ch: "X", c: "226 178 82" },
  { ch: "O", c: "241 187 54" },
  { ch: "R", c: "255 46 64" },
  { ch: "A", c: "232 228 218" },
];
const JUDGES = ["PERFECT", "PERFECT", "GREAT", "PERFECT", "GREAT", "PERFECT"];

/** Las letras de NEXORA como carriles: una nota cae sobre la siguiente letra y la "acierta". lit = letras ya encendidas (0-6). */
export function BootWord({ lit, small = false }: { lit: number; small?: boolean }) {
  return (
    <div className={`bw ${small ? "bw-sm" : ""}`} aria-hidden>
      {LETTERS.map((l, i) => (
        <span
          key={i}
          className={`bl ${i < lit ? "on" : ""} ${i === lit ? "next" : ""} ${i === lit - 1 ? "flash" : ""}`}
          style={{ "--c": l.c } as React.CSSProperties}
        >
          {l.ch}
          <i />
          {i === lit - 1 && <b key={`j${lit}`}>{JUDGES[i]}</b>}
        </span>
      ))}
    </div>
  );
}

/** Barra segmentada (como la energía de un juego). progress 0-100. */
export function SegBar({ progress, segments = 30, className = "" }: { progress: number; segments?: number; className?: string }) {
  const on = Math.round((Math.max(0, Math.min(100, progress)) / 100) * segments);
  return (
    <div className={`segbar ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
      {Array.from({ length: segments }, (_, i) => <i key={i} className={i < on ? "on" : ""} />)}
    </div>
  );
}

/**
 * Cargador de NEXORA para toda la web: logo, letras que se van acertando y barra segmentada.
 * Sin `progress` se mueve solo en bucle (para esperas de duración desconocida).
 */
export function BootLoader({ progress, label }: { progress?: number; label?: string }) {
  const [auto, setAuto] = useState(0);
  const determinate = typeof progress === "number";

  useEffect(() => {
    if (determinate) return;
    const id = setInterval(() => setAuto((a) => (a >= 100 ? 0 : a + 100 / 7)), 260);
    return () => clearInterval(id);
  }, [determinate]);

  const value = determinate ? progress! : auto;
  const lit = Math.min(LETTERS.length, Math.floor((value / 100) * (LETTERS.length + 0.001)));

  return (
    <div className="bootload" role="status" aria-live="polite">
      <Logo className="h-12 w-12" />
      <BootWord lit={lit} small />
      <SegBar progress={value} segments={24} />
      {label && <p className="label text-dim">{label}</p>}
    </div>
  );
}
