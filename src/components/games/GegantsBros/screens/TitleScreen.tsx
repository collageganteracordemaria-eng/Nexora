"use client";

import styles from "../css/GegantsBros.module.css";
import { BASE } from "../data/sprites";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface Props { onPlay: () => void; onConfig: () => void; onTutorial: () => void; onMenu: () => void; hasProgress: boolean }

export function TitleScreen({ onPlay, onConfig, onTutorial, onMenu, hasProgress }: Props) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  const bg = (p: string) => ({ backgroundImage: `url(${BASE}/${p})` });
  return (
    <div className={`${styles.screen} ${styles.title}`}>
      <div className={styles.tSky} style={bg("level/day/sky.webp")} />
      <div className={styles.tCity2} style={bg("level/day/edif2.webp")} />
      <div className={styles.tCity} style={bg("level/day/edif1.webp")} />
      <div className={styles.tGround} style={bg("level/day/ground.webp")} />
      <img className={styles.tDragon} src={`${BASE}/chars/dr-l-open.webp`} alt="" draggable={false} />
      <img className={styles.tHero} src={`${BASE}/chars/p-idle-wings.webp`} alt="" draggable={false} />
      <img className={styles.tDevil} src={`${BASE}/chars/dev-l1.webp`} alt="" draggable={false} />
      <div className={styles.titleContent}>
        <div className={styles.titleFesta}>{tr("Gegants, gralles i tabals")}</div>
        <div className={styles.titleMain}>GEGANTS<span>BROS</span></div>
        <div className={styles.titleSub}>Plataformes de festa major</div>
        <div className={styles.titleDivider}><span>✦</span></div>
        <button className={styles.btnPrimary} onClick={onPlay}>{hasProgress ? tr("CONTINUAR") : tr("JUGAR")}</button>
        <button className={styles.btnPrimary} onClick={onConfig}>{tr("CONFIGURA")}</button>
        <div className={styles.titleKeys}>
          <span className={styles.keyPill}>← → moure</span>
          <span className={styles.keyPill}>↑ / ESPAI saltar</span>
          <span className={styles.keyPill}>MAJ córrer</span>
          <span className={styles.keyPill}>X foc</span>
          <span className={styles.keyPill}>1 2 3 objectes</span>
        </div>
      </div>
    </div>
  );
}
