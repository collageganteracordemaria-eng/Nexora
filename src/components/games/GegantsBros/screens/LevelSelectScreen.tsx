"use client";

import styles from "../css/GegantsBros.module.css";
import { useEffect, useState } from "react";
import { BASE, themeImagePaths, type ThemeId } from "../data/sprites";
import { getLevel, GRALLA_COLORS, LEVEL_COUNT } from "../data/levels";
import type { Progress } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface Props { progress: Progress; onBack: () => void; onPlay: (i: number) => void; onCharacters: (i: number) => void }

export function LevelSelectScreen({ progress, onBack, onPlay, onCharacters }: Props) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  // Cada nivel usa su propio cielo/casas/suelo; si aún no existe la imagen se usa la del tema de respaldo.
  const [imgs, setImgs] = useState<Record<string, string>>({});
  useEffect(() => {
    let alive = true;
    for (let i = 0; i < LEVEL_COUNT; i++) for (const f of ["sky", "edif1", "ground"]) {
      const th = getLevel(i).theme, key = `${th}/${f}`, paths = themeImagePaths(th, f);
      const tryAt = (k: number) => { const im = new Image(); im.onload = () => alive && setImgs((o) => ({ ...o, [key]: paths[k] })); im.onerror = () => { if (k + 1 < paths.length) tryAt(k + 1); }; im.src = paths[k]; };
      tryAt(0);
    }
    return () => { alive = false; };
  }, []);
  const bg = (th: ThemeId, f: string) => ({ backgroundImage: `url(${imgs[`${th}/${f}`] ?? themeImagePaths(th, f)[0]})` });
  return (
    <div className={`${styles.screen} ${styles.panel}`}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>← {tr("TORNAR")}</button>
        <div className={styles.selectTitle}>{tr("TRIA NIVELL")}</div>
      </div>
      <div className={styles.scroll}>
        <div className={styles.levelsGrid}>
          {Array.from({ length: LEVEL_COUNT }, (_, i) => {
            const L = getLevel(i), rec = progress.levels[L.id], locked = i >= progress.unlocked;
            return (
              <div key={L.id} style={{display:"grid",gap:6}}>
              <button className={styles.lvlCard} disabled={locked} onClick={() => onPlay(i)} aria-label={L.name}>
                <div className={styles.lvlBg} style={bg(L.theme, "sky")} />
                <div className={styles.lvlCity} style={bg(L.theme, "edif1")} />
                <div className={styles.lvlGround} style={bg(L.theme, "ground")} />
                <img className={styles.lvlHero} src={`${BASE}/chars/${L.boss ? "p-gralla-r" : "p-run-r1"}.webp`} alt="" draggable={false} />
                <div className={styles.lvlOverlay} />
                {L.boss && <span className={styles.bossTag}>{tr(i === LEVEL_COUNT - 1 ? "CAP FINAL" : "CAP DE NIVELL")}</span>}
                <div className={styles.starsBadge}>{[1, 2, 3].map((s) => <span key={s} className={`${styles.star} ${rec && rec.stars >= s ? styles.filled : styles.empty}`}>★</span>)}</div>
                <div className={styles.lvlInfo}>
                  <span className={styles.lvlNum}>{tr("Nivell")} {L.id} · {L.subtitle}</span>
                  <span className={styles.lvlName}>{L.name}</span>
                  <span className={styles.lvlBlurb}>{L.blurb}</span>
                  <div className={styles.lvlMeta}>
                    <span className={styles.lvlBest}>{rec ? `${tr("Rècord")}: ${rec.best.toLocaleString("es-ES")}` : locked ? "" : tr("Sense rècord")}</span>
                    <span className={styles.lvlGrallas}>{GRALLA_COLORS.map((c) => <img key={c} src={`${BASE}/objects/gralla-${c}.webp`} alt="" className={rec?.grallas.includes(c) ? "" : styles.off} draggable={false} />)}</span>
                  </div>
                </div>
                {locked && <div className={styles.lockVeil}><div><b>🔒</b>{tr("Supera el nivell anterior")}</div></div>}
              </button>
              <button className={styles.btnPrimary} disabled={locked} onClick={() => onCharacters(i)}>👑 PERSONATGE PER A AQUEST MAPA</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
