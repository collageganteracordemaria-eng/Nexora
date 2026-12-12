"use client";

import styles from "../css/GegantsBros.module.css";
import { BASE } from "../data/sprites";
import { GRALLA_COLORS, LEVEL_COUNT } from "../data/levels";
import type { LevelResult } from "../engine/engine";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

interface WinProps { result: LevelResult; levelName: string; newRecord: boolean; loggedIn: boolean; onNext: () => void; onRetry: () => void; onLevels: () => void }
export function ResultScreen({ result, levelName, newRecord, loggedIn, onNext, onRetry, onLevels }: WinProps) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  const last = result.levelIndex + 1 >= LEVEL_COUNT;
  return (
    <div className={`${styles.screen} ${styles.result}`}>
      <div className={styles.resultContent}>
        <div className={styles.resultLabel}>{last ? tr("Has salvat la basílica!") : tr("Nivell superat")}</div>
        <div className={styles.resultName}>{levelName}</div>
        <div className={styles.resultStars}>{[1, 2, 3].map((s) => <span key={s} className={`${styles.star} ${result.stars >= s ? styles.filled : styles.empty}`}>★</span>)}</div>
        <div className={styles.resultScore}>{result.score.toLocaleString("es-ES")}</div>
        <div className={styles.resultScoreLabel}>{tr("PUNTS")}</div>
        {newRecord && <div className={styles.newRecord}>★ {tr("NOU RÈCORD")} ★</div>}
        <div className={styles.resultStats}>
          <div className={styles.rstat}><span className={styles.rstatVal}>{result.notes}/{result.totalNotes}</span><span className={styles.rstatLbl}>{tr("Notes")}</span></div>
          <div className={styles.rstat}><span className={styles.rstatVal}>{result.kills}</span><span className={styles.rstatLbl}>{tr("Enemics")}</span></div>
          <div className={styles.rstat}><span className={styles.rstatVal}>{fmt(result.time)}</span><span className={styles.rstatLbl}>{tr("Temps")} ({fmt(result.par)})</span></div>
        </div>
        <div className={styles.resultGrallas}>{GRALLA_COLORS.map((c) => <img key={c} src={`${BASE}/objects/gralla-${c}.webp`} alt="" className={result.grallas.includes(c) ? "" : styles.off} draggable={false} />)}</div>
        <div className={styles.rstatLbl}>{tr("Bonus de temps, cors i vides")}: +{result.bonus.toLocaleString("es-ES")}</div>
        <div className={styles.resultBtns}>
          {!last && <button className={styles.btnPrimary} style={{ minWidth: 0 }} onClick={onNext}>{tr("SEGÜENT NIVELL")}</button>}
          <button className={styles.btnSecondary} onClick={onRetry}>↺ {tr("REPETIR")}</button>
          <button className={styles.btnSecondary} onClick={onLevels}>{tr("NIVELLS")}</button>
        </div>
        {!loggedIn && <p className={styles.pNote}>{tr("Vols guardar rècords al teu compte?")} <a href="/register?next=/games/gegants-bros">{tr("Crea el teu compte gratis")}</a>.</p>}
      </div>
    </div>
  );
}

interface OverProps { score: number; levelName: string; notes: number; kills: number; onRetry: () => void; onLevels: () => void }
export function GameOverScreen({ score, levelName, notes, kills, onRetry, onLevels }: OverProps) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  return (
    <div className={`${styles.screen} ${styles.result}`}>
      <div className={styles.resultContent}>
        <img src={`${BASE}/chars/p-burn.webp`} alt="" style={{ height: 150 }} draggable={false} />
        <div className={styles.resultLabel}>{tr("Fi de la partida")}</div>
        <div className={styles.resultName}>{levelName}</div>
        <div className={styles.resultScore}>{score.toLocaleString("es-ES")}</div>
        <div className={styles.resultScoreLabel}>{tr("PUNTS")}</div>
        <div className={styles.rstatLbl}>{notes} {tr("notes")} · {kills} {tr("enemics")}</div>
        <div className={styles.resultBtns}>
          <button className={styles.btnPrimary} style={{ minWidth: 0 }} onClick={onRetry}>{tr("REINTENTAR")}</button>
          <button className={styles.btnSecondary} onClick={onLevels}>{tr("NIVELLS")}</button>
        </div>
      </div>
    </div>
  );
}
