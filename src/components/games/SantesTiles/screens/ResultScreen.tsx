"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import styles from "../css/SantesTiles.module.css";
import type { EngineResult } from "../engine/engine";
import { getSongProgress, setSongProgress, incrementPlays } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface ResultScreenProps {
  result: EngineResult;
  onMenu: () => void;
  onRetry: (playbackSpeed: number) => void;
  missionRewards?: { id: string; title: string; rewardCoins: number; trophy: string; titleReward?: string }[];
  /** Contenido extra bajo los botones (p. ej. aviso para invitados). Va dentro del flujo, no flotando. */
  footer?: ReactNode;
}

export function ResultScreen({ result, onMenu, onRetry, missionRewards = [], footer }: ResultScreenProps) {
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const [newSpeedUnlocked, setNewSpeedUnlocked] = useState<number | null>(null);
  // Evita procesar dos veces el mismo resultado (React Strict Mode ejecuta los efectos 2 veces en desarrollo).
  const processedRef = useRef<EngineResult | null>(null);

  useEffect(() => {
    if (processedRef.current === result) return;
    processedRef.current = result;
    const hitPct = result.totalNotes > 0 ? result.hitCount / result.totalNotes : 0;
    const stars = hitPct >= 0.95 ? 3 : hitPct >= 0.75 ? 2 : hitPct >= 0.5 ? 1 : 0;
    const prev = getSongProgress(result.song.id);
    const currentSpeed = Math.max(1, Math.min(5, result.playbackMultiplier || 1));
    const previousSpeed = Math.max(prev.unlockedSpeed || (prev.exUnlocked ? 2 : 1), 1);
    const nextSpeed = result.completed && currentSpeed < 5 && currentSpeed >= previousSpeed ? currentSpeed + 1 : null;
    const unlockSpeed = nextSpeed !== null && nextSpeed > previousSpeed ? nextSpeed : null;
    setSongProgress(result.song.id, {
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, result.score),
      exUnlocked: prev.exUnlocked || currentSpeed >= 2 || unlockSpeed !== null,
      unlockedSpeed: Math.max(previousSpeed, currentSpeed, unlockSpeed || 1),
    });
    incrementPlays();
    setNewSpeedUnlocked(unlockSpeed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const hitPct = result.totalNotes > 0 ? result.hitCount / result.totalNotes : 0;
  const stars = hitPct >= 0.95 ? 3 : hitPct >= 0.75 ? 2 : hitPct >= 0.5 ? 1 : 0;

  return (
    <div className={styles.screenResult}>
      <div className={styles.resultContent}>
        <div className={styles.resultLabel}>{tr("Resultat")}</div>
        <div className={styles.resultSong}>{result.song.title.toUpperCase()}{(result.playbackMultiplier || 1) > 1 ? ` · ${result.playbackMultiplier}×` : ''}</div>
        <div className={styles.resultStars}>
          {[1, 2, 3].map((i) => (
            <span key={i} style={{ color: stars >= i ? '#c8a84b' : '#2a2a2a' }}>★</span>
          ))}
        </div>
        <div className={styles.resultScore}>{result.score.toLocaleString()}</div>
        <div className={styles.resultScoreLabel}>{tr("PUNTS")}</div>
        <div className={styles.resultStats}>
          <div className={styles.rstat}><div className={styles.rstatVal}>{result.perfectCount}</div><div className={styles.rstatLbl}>{tr("Perfect")}</div></div>
          <div className={styles.rstat}><div className={styles.rstatVal}>{result.greatCount}</div><div className={styles.rstatLbl}>{tr("Great")}</div></div>
          <div className={styles.rstat}><div className={styles.rstatVal}>{result.missCount}</div><div className={styles.rstatLbl}>{tr("Fallo")}</div></div>
        </div>
        {newSpeedUnlocked && <div className={`${styles.unlockBanner} ${styles.show}`}>✦ {tr("Has desbloquejat la velocitat")} {newSpeedUnlocked}×!</div>}
        {missionRewards.length > 0 && <div style={{ margin: "12px auto", padding: "12px 14px", width: "100%", maxWidth: 420, boxSizing: "border-box", border: "1px solid rgba(200,168,75,.45)", borderRadius: 12, background: "rgba(200,168,75,.08)", color: "#f3e5b5", textAlign: "left" }}><strong style={{ display: "block", marginBottom: 7 }}>🏆 ¡Misión completada!</strong>{missionRewards.map(m => <div key={m.id} style={{ fontSize: 12, padding: "3px 0" }}>{m.trophy} {m.title} · +{m.rewardCoins} NC{m.titleReward ? ` · Título: ${m.titleReward}` : ""}</div>)}</div>}
        <div className={styles.resultBtns}>
          <button className={styles.btnSecondary} onClick={onMenu}>{tr("Menú")}</button>
          <button className={newSpeedUnlocked ? styles.btnSecondary : styles.btnPrimary} onClick={() => onRetry(result.playbackMultiplier || 1)}>
            {`TORNAR A JUGAR · ${result.playbackMultiplier || 1}×`}
          </button>
          {newSpeedUnlocked && (
            <button className={styles.btnPrimary} onClick={() => onRetry(newSpeedUnlocked)}>
              {`JUGAR ${newSpeedUnlocked}×`}
            </button>
          )}
        </div>
        {footer}
      </div>
    </div>
  );
}