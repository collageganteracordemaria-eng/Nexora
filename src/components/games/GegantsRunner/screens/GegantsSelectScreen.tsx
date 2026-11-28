"use client";

import { useEffect, useRef, useState } from "react";
import s from "../css/GegantsRunner.module.css";
import { GIGANTS, RECORREGUTS, type GigantDef, type GigantId } from "../data/data";
import { drawGigant, getRecord } from "../engine/engine";

interface Props {
  gigantId: GigantId;
  recorregutId: string;
  onGigant: (id: GigantId) => void;
  onRecorregut: (id: string) => void;
  onStart: () => void;
  onBack: () => void;
}

function Preview({ def, activa }: { def: GigantDef; activa: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGigant(
        ctx,
        def,
        canvas.width / 2,
        canvas.height - 10,
        canvas.height - 36,
        activa ? (now - t0) / 1000 : 0
      );
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [def, activa]);

  return <canvas ref={ref} width={140} height={170} className={s.preview} aria-hidden="true" />;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={s.stat}>
      <span className={s.statLabel}>{label}</span>
      <div className={s.bar}>
        <div className={s.barFill} style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
    </div>
  );
}

export default function GigantSelectScreen({
  gigantId,
  recorregutId,
  onGigant,
  onRecorregut,
  onStart,
  onBack,
}: Props) {
  const [records, setRecords] = useState<Record<string, number>>({});

  useEffect(() => {
    const r: Record<string, number> = {};
    for (const rec of RECORREGUTS) r[rec.id] = getRecord(rec.id);
    setRecords(r);
  }, []);

  return (
    <div className={s.screen}>
      <h2 className={s.heading}>Tria el teu gegant</h2>
      <div className={s.cards}>
        {GIGANTS.map((g) => (
          <button
            key={g.id}
            className={`${s.card} ${g.id === gigantId ? s.cardActive : ""}`}
            onClick={() => onGigant(g.id)}
            aria-pressed={g.id === gigantId}
          >
            <Preview def={g} activa={g.id === gigantId} />
            <p className={s.cardName}>{g.nom}</p>
            <p className={s.cardDesc}>{g.descripcio}</p>
            <Stat label="Vides" value={g.vidas / 4} />
            <Stat label="Velocitat" value={(g.velocitat - 0.85) / 0.35} />
            <Stat label="Agilitat" value={g.agilitat / 1.5} />
            <Stat label="Punts" value={g.multiplicador / 1.6} />
          </button>
        ))}
      </div>

      <h2 className={s.heading}>Tria el recorregut</h2>
      <div className={s.routes}>
        {RECORREGUTS.map((r) => (
          <button
            key={r.id}
            className={`${s.route} ${r.id === recorregutId ? s.routeActive : ""}`}
            onClick={() => onRecorregut(r.id)}
            aria-pressed={r.id === recorregutId}
          >
            <span className={s.routeName}>
              {r.nom}
              <span className={s.routeDif}>{r.dificultat}</span>
            </span>
            <p className={s.routeDesc}>{r.descripcio}</p>
            {records[r.id] > 0 && <p className={s.routeRecord}>Rècord: {records[r.id]}</p>}
          </button>
        ))}
      </div>

      <div className={s.btnRow}>
        <button className={s.btnGhost} onClick={onBack}>
          Enrere
        </button>
        <button className={s.btn} onClick={onStart}>
          Córrer!
        </button>
      </div>
    </div>
  );
}