"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "../css/SantesTiles.module.css";
import { SANTES_SONGS } from "../data/songs";
import { getSongProgress } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";
import type { SantesSong } from "@/types/santes-tiles";
import type { SpeedKey } from "../storage/storage";

interface SongSelectScreenProps {
  onBack: () => void;
  onPlay: (song: SantesSong, isEx: boolean, speed: SpeedKey, playbackSpeed?: number) => void;
  ownedSongs?: string[];
}

const CATEGORIES = ["ALL", "Les Santes", "Generals", "Sant Jordi"];
const PREMIUM_FUTURE_SONGS = ["polca_dours", "dolors_de_munt"];
const MAX_SPEED = 5;

/** Velocidad máxima desbloqueada de UNA canción (1 = solo normal). */
function unlockedSpeedOf(songId: string): number {
  const progress = getSongProgress(songId);
  const value = progress.unlockedSpeed || (progress.exUnlocked ? 2 : 1);
  return Math.max(1, Math.min(MAX_SPEED, value));
}

const MODAL_CSS = `
@keyframes stSpdFade { from { opacity: 0 } to { opacity: 1 } }
@keyframes stSpdPop { from { opacity: 0; transform: translateY(14px) scale(.96) } to { opacity: 1; transform: none } }
.stSpdBackdrop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.72); backdrop-filter: blur(4px); animation: stSpdFade .15s ease-out; }
.stSpdCard { position: relative; width: min(420px, 100%); max-height: 90vh; overflow-y: auto; padding: 22px 20px 18px; border-radius: 16px; border: 1px solid rgba(200,168,75,.45); background: linear-gradient(160deg, #1b1426, #0e0a14); color: #f3e5b5; box-shadow: 0 20px 60px rgba(0,0,0,.6); animation: stSpdPop .18s ease-out; }
.stSpdClose { position: absolute; top: 10px; right: 12px; width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(200,168,75,.35); background: transparent; color: #f3e5b5; font-size: 16px; cursor: pointer; }
.stSpdClose:hover { background: rgba(200,168,75,.18); }
.stSpdLabel { font-size: 11px; letter-spacing: .18em; color: rgba(243,229,181,.65); text-align: center; }
.stSpdSong { margin: 4px 0 2px; font-size: 20px; font-weight: 800; text-align: center; letter-spacing: .04em; }
.stSpdMeta { margin-bottom: 16px; font-size: 12px; text-align: center; color: rgba(243,229,181,.6); }
.stSpdList { display: flex; flex-direction: column; gap: 9px; }
.stSpdBtn { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 13px 16px; border-radius: 12px; border: 1px solid rgba(200,168,75,.5); background: rgba(200,168,75,.1); color: #fff; font-size: 17px; font-weight: 800; cursor: pointer; text-align: left; transition: transform .1s, background .1s; }
.stSpdBtn:hover { background: rgba(200,168,75,.24); transform: translateY(-1px); }
.stSpdBtn small { font-size: 11px; font-weight: 500; color: rgba(243,229,181,.7); }
.stSpdBtn.best { border-color: #f0d484; background: rgba(240,212,132,.2); }
.stSpdBtn.locked { cursor: not-allowed; opacity: .45; border-style: dashed; background: rgba(255,255,255,.04); }
.stSpdBtn.locked:hover { transform: none; background: rgba(255,255,255,.04); }
`;

export function SongSelectScreen({ onBack, onPlay, ownedSongs = [] }: SongSelectScreenProps) {
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<SpeedKey>("normal");
  // Canción cuyo selector de dificultad (Normal / ×2 / ×3...) está abierto.
  const [picker, setPicker] = useState<{ song: SantesSong; unlocked: number } | null>(null);

  const filtered = useMemo(
    () =>
      SANTES_SONGS.filter((s) => {
        const matchesCat = category === "ALL" || s.categoria === category;
        const matchesQuery = s.title.toLowerCase().includes(query.toLowerCase());
        return matchesCat && matchesQuery;
      }),
    [category, query],
  );

  useEffect(() => {
    if (!picker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPicker(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picker]);

  function handleCardClick(song: SantesSong) {
    // Solo los temas futuros expresamente marcados como premium requieren compra.
    if (PREMIUM_FUTURE_SONGS.includes(song.id) && !ownedSongs.includes(song.id)) return;
    const unlocked = unlockedSpeedOf(song.id);
    // Sin ninguna velocidad extra desbloqueada en ESTA canción: se juega directamente en Normal.
    if (unlocked <= 1) {
      onPlay(song, false, difficulty, 1);
      return;
    }
    setPicker({ song, unlocked });
  }

  function choose(speed: number) {
    if (!picker) return;
    const { song } = picker;
    setPicker(null);
    onPlay(song, false, difficulty, speed);
  }

  const difficultyLabel = difficulty === "easy" ? tr("Fàcil") : difficulty === "hard" ? tr("Difícil") : tr("Normal");

  return (
    <div className={styles.screenSelect}>
      <style>{MODAL_CSS}</style>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>← {tr("TORNAR")}</button>
        <div className={styles.selectTitle}>{tr("TRIA UNA CANÇÓ")}</div>
      </div>

      <div className={styles.appPanels}>
        <div className={styles.appPanel}>
          <div className={styles.panelToolbar}>
            <div className={styles.categorySelector}>
              {CATEGORIES.map((cat) => (
                <button key={cat} className={`${styles.catBtn} ${category === cat ? styles.active : ""}`} onClick={() => setCategory(cat)}>
                  {cat === "ALL" ? "Totes" : cat}
                </button>
              ))}
            </div>

            <div className={styles.searchBar}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden style={{ color: "rgba(200,168,75,0.7)" }}>
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
              </svg>
              <input className={styles.searchInput} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Cerca una cançó...")} aria-label="Cercar cançó" />
            </div>

            <div className={styles.filterRow}>
              <label className={styles.cselNative2}>
                <span className={styles.cselTag}>{tr("Dificultat")}</span>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as SpeedKey)}>
                  <option value="easy">{tr("Fàcil")}</option>
                  <option value="normal">Normal</option>
                  <option value="hard">{tr("Difícil")}</option>
                </select>
              </label>
            </div>
          </div>

          <div className={styles.songsGrid}>
            {filtered.map((song) => {
              const progress = getSongProgress(song.id);
              const unlocked = unlockedSpeedOf(song.id);
              return (
                <div key={song.id} className={styles.songCard} onClick={() => handleCardClick(song)}>
                  <div className={styles.songCardBg} style={{ backgroundImage: `url(${song.bgImage})` }} />
                  <div className={styles.songCardOverlay} />
                  <div className={styles.songCardInfo}>
                    <div className={styles.songCardTitle}>{song.title}</div>
                    <div className={styles.songCardMeta}>
                      {song.artist} · {Math.floor(song.duration / 60)}:{String(Math.floor(song.duration % 60)).padStart(2, "0")}
                    </div>
                    <div className={styles.songCardDifficulty}>{song.dificultad}</div>
                    <div className={styles.songCardCategory}>{song.categoria}</div>
                  </div>
                  <div className={styles.songStars}>
                    {[1, 2, 3].map((i) => (
                      <span key={i} className={`${styles.star} ${progress.stars >= i ? styles.filled : styles.empty}`}>★</span>
                    ))}
                  </div>
                  {unlocked > 1 && <div className={styles.badgeEx}>HASTA {unlocked}×</div>}
                  {PREMIUM_FUTURE_SONGS.includes(song.id) && !ownedSongs.includes(song.id) && <div className={styles.badgeEx}>🔒 PREMIUM</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {picker && (
        <div className="stSpdBackdrop" onClick={() => setPicker(null)} role="dialog" aria-modal="true" aria-label={tr("TRIA LA DIFICULTAT")}>
          <div className="stSpdCard" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="stSpdClose" onClick={() => setPicker(null)} aria-label={tr("Tanca")}>✕</button>
            <div className="stSpdLabel">{tr("TRIA LA DIFICULTAT")}</div>
            <div className="stSpdSong">{picker.song.title}</div>
            <div className="stSpdMeta">{tr("Dificultat")}: {difficultyLabel}</div>
            <div className="stSpdList">
              {Array.from({ length: Math.min(MAX_SPEED, picker.unlocked + 1) }, (_, i) => i + 1).map((speed) => {
                const isLocked = speed > picker.unlocked;
                const label = speed === 1 ? "Normal" : `×${speed}`;
                if (isLocked) {
                  return (
                    <button key={speed} type="button" className="stSpdBtn locked" disabled>
                      <span>🔒 {label}</span>
                      <small>{tr("Completa la dificultat anterior per desbloquejar")}</small>
                    </button>
                  );
                }
                return (
                  <button
                    key={speed}
                    type="button"
                    className={`stSpdBtn ${speed === picker.unlocked && speed > 1 ? "best" : ""}`}
                    onClick={() => choose(speed)}
                  >
                    <span>{label}</span>
                    <small>{speed === 1 ? "1×" : `${speed}×`}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}