"use client";

import s from "../css/GegantsRunner.module.css";
import type { GigantDef, RecorregutDef } from "../data/data";
import type { RunnerResult } from "../engine/engine";

interface Props {
  resultat: RunnerResult;
  gigant: GigantDef;
  recorregut: RecorregutDef;
  onRetry: () => void;
  onChange: () => void;
  onExit?: () => void;
}

function temps(segons: number) {
  const m = Math.floor(segons / 60);
  const sec = String(segons % 60).padStart(2, "0");
  return `${m}:${sec}`;
}

export default function ResultScreen({
  resultat,
  gigant,
  recorregut,
  onRetry,
  onChange,
  onExit,
}: Props) {
  return (
    <div className={s.screen}>
      <h2 className={s.heading}>Fi del recorregut</h2>
      <p className={s.subtitle}>
        {gigant.nom} · {recorregut.nom}
      </p>

      <p className={s.bigScore}>{resultat.puntuacio}</p>
      {resultat.nouRecord && <p className={s.newRecord}>Nou rècord!</p>}

      <div className={s.resultBox}>
        <div className={s.resultLine}>
          <span>Distància</span>
          <strong>{resultat.distancia} m</strong>
        </div>
        <div className={s.resultLine}>
          <span>Caramels</span>
          <strong>{resultat.monedes}</strong>
        </div>
        <div className={s.resultLine}>
          <span>Temps</span>
          <strong>{temps(resultat.temps)}</strong>
        </div>
      </div>

      <div className={s.btnRow}>
        <button className={s.btn} onClick={onRetry} autoFocus>
          Tornar a córrer
        </button>
        <button className={s.btnGhost} onClick={onChange}>
          Canviar gegant
        </button>
        {onExit && (
          <button className={s.btnGhost} onClick={onExit}>
            Sortir
          </button>
        )}
      </div>
    </div>
  );
}