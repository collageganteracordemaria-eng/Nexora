"use client";

import s from "../css/GegantsRunner.module.css";

interface Props {
  onPlay: () => void;
  onExit?: () => void;
}

export default function TitleScreen({ onPlay, onExit }: Props) {
  return (
    <div className={s.screen}>
      <h1 className={s.title}>Gegants Runner</h1>
      <p className={s.subtitle}>
        La Riera de Mataró és teva. Esquiva les carrosses, salta les tanques i recull monedes, gralles i tabals.
      </p>
      <p className={s.hint}>Una cursa 3D per les Santes · Tria el teu gegant i surt a córrer</p>
      <div className={s.btnRow}>
        <button className={s.btn} onClick={onPlay} autoFocus>
          Jugar
        </button>
        {onExit && (
          <button className={s.btnGhost} onClick={onExit}>
            Sortir
          </button>
        )}
      </div>
      <p className={s.hint}>
        Fletxes o A / D per canviar de carril · Amunt, W o espai per saltar · Avall o S per
        lliscar · P per fer pausa
      </p>
      <p className={s.hint}>Al mòbil: llisca amb el dit en qualsevol direcció.</p>
    </div>
  );
}