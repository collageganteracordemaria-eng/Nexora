"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./css/GegantsBros.module.css";
import santesStyles from "../SantesTiles/css/SantesTiles.module.css";
import "../SantesTiles/css/santes-tiles-dynamic.css";
import { ProfilePanel } from "../SantesTiles/screens/ProfilePanel";
import { LeaderboardPanel } from "../SantesTiles/screens/LeaderboardPanel";
import { MissionsPanel } from "../SantesTiles/screens/MissionsPanel";
import { ShopScreen } from "./screens/ShopScreen";
import { TitleScreen } from "./screens/TitleScreen";
import { GameMenuScreen } from "./screens/GameMenuScreen";
import { CharactersScreen } from "./screens/CharactersScreen";
import type { CharacterId } from "./data/characters";
import { TutorialScreen } from "./screens/TutorialScreen";
import { LevelSelectScreen } from "./screens/LevelSelectScreen";
import { ConfigScreen } from "./screens/ConfigScreen";
import { GameScreen } from "./screens/GameScreen";
import { GameOverScreen, ResultScreen } from "./screens/ResultScreen";
import { GameAudio } from "./engine/audio";
import type { EngineEvent, LevelResult } from "./engine/engine";
import { LEVEL_COUNT, getLevel } from "./data/levels";
import {
  DEFAULT_PROGRESS, loadKeys, loadProgress, loadSettings, saveKeys, saveProgress, saveSettings,
  type KeyMap, type Progress, type Settings,
} from "./storage/storage";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type Screen = "title" | "menu" | "characters" | "levels" | "config" | "tutorial" | "game" | "result" | "gameover" | "profile" | "leaderboard" | "shop" | "missions";
type NavIcon = "music" | "trophy" | "user" | "gear" | "store" | "scroll" | "crown";
const TABS: ReadonlyArray<{ id: "levels" | "leaderboard" | "profile" | "config" | "shop" | "missions" | "characters"; label: string; icon: NavIcon }> = [
  { id: "levels", label: "Inici", icon: "music" },
  { id: "leaderboard", label: "Classificació", icon: "trophy" },
  { id: "profile", label: "Perfil", icon: "user" },
  { id: "config", label: "Configuració", icon: "gear" },
  { id: "shop", label: "Botiga", icon: "store" },
  { id: "missions", label: "Missions", icon: "scroll" },
  { id: "characters", label: "Personatges", icon: "crown" },
];
function NavIconView({ name }: { name: NavIcon }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg viewBox="0 0 24 24" aria-hidden {...common}>
    {name === "music" && <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />}
    {name === "trophy" && <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4M12 14v4M8 20h8" />}
    {name === "user" && <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21a8 8 0 0 1 16 0" />}
    {name === "gear" && <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>}
    {name === "store" && <path d="M3 9l2-5h14l2 5M3 9h18M4 9v11h16V9M9 20v-6h6v6" />}
    {name === "scroll" && <path d="M8 4h11v16H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h2zm0 0v13a3 3 0 0 1-3 3M11 9h5M11 13h5" />}
    {name === "crown" && <path d="m2 8 5 4 5-7 5 7 5-4-2 12H4L2 8z" />}
  </svg>;
}

/**
 * Gegants Bros · plataformas de festa major.
 * Menús con la misma estética que Santes Tiles; motor propio en engine/ (canvas 2D, 60 fps fijos).
 */
export default function GegantsBros() {
  const { user, token } = useAuth();
  const [screen, setScreen] = useState<Screen>("title");
  const [levelIndex, setLevelIndex] = useState(0);
  const [characterMapIndex, setCharacterMapIndex] = useState(0);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>("robafaves");
  const [keys, setKeys] = useState<KeyMap>(() => loadKeys());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [result, setResult] = useState<LevelResult | null>(null);
  const [newRecord, setNewRecord] = useState(false);
  const [over, setOver] = useState<Extract<EngineEvent, { type: "gameover" }> | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const audio = useMemo(() => new GameAudio(), []);
  const startedAt = useRef(0);

  // cargar preferencias en cliente (evita desajustes de hidratación)
  useEffect(() => { setKeys(loadKeys()); setSettings(loadSettings()); setProgress(loadProgress()); setCoarse(window.matchMedia("(pointer: coarse)").matches); }, []);
  useEffect(() => {
    if (!token) {
      try {
        const saved = JSON.parse(localStorage.getItem("gb_character_loadout") || "{}");
        const migrated = Object.fromEntries(Object.entries(saved).map(([level, id]) => [level, id === "geganta" ? "robafaves" : id]));
        localStorage.setItem("gb_character_loadout", JSON.stringify(migrated));
      } catch { /* preferències locals opcionals */ }
      return;
    }
    api.get<{ selectedByLevel: Record<string, CharacterId> }>("/games/gegants-bros/loadout", { token })
      .then(data => {
        const saved = JSON.parse(localStorage.getItem("gb_character_loadout") || "{}");
        const migrated = Object.fromEntries(Object.entries(saved).map(([level, id]) => [level, id === "geganta" ? "robafaves" : id]));
        localStorage.setItem("gb_character_loadout", JSON.stringify({ ...migrated, ...data.selectedByLevel }));
      }).catch(() => undefined);
  }, [token]);
  useEffect(() => { audio.setVolumes(settings.music, settings.sfx); }, [audio, settings]);
  useEffect(() => () => audio.dispose(), [audio]);

  // música de menú (tras el primer gesto del usuario)
  const interacted = useRef(false);
  useEffect(() => {
    if (!interacted.current) return;
    if (screen === "game") return;
    audio.startMusic("day");
  }, [screen, audio]);
  const wake = () => { audio.resume(); if (!interacted.current) { interacted.current = true; if (screen !== "game") audio.startMusic("day"); } };

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => undefined); return; }
    if (pseudoFs) { setPseudoFs(false); return; }
    const el = containerRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => setPseudoFs(true)); else setPseudoFs(true);
  }, [pseudoFs]);
  const isFs = fullscreen || pseudoFs;

  const changeKeys = useCallback((k: KeyMap) => { setKeys(k); saveKeys(k); }, []);
  const changeSettings = useCallback((s: Settings) => { setSettings(s); saveSettings(s); }, []);
  const resetProgress = useCallback(() => { setProgress(DEFAULT_PROGRESS); saveProgress(DEFAULT_PROGRESS); }, []);

  const play = (i: number) => {
    audio.sfx("select");
    const levelId = String(getLevel(i).id);
    try { const saved = JSON.parse(localStorage.getItem("gb_character_loadout") || "{}"); setSelectedCharacter(saved[levelId] || "robafaves"); } catch { setSelectedCharacter("robafaves"); }
    setLevelIndex(i); setGameKey((k) => k + 1); startedAt.current = Date.now(); setScreen("game");
  };

  const post = useCallback((score: number, level: number, meta: Record<string, unknown>) => {
    if (!token) return;
    void api.post("/games/sessions", { gameSlug: "gegants-bros", score, durationMs: Date.now() - startedAt.current, metadata: { level: level + 1, ...meta } }, { token }).catch(() => undefined);
  }, [token]);

  const onComplete = useCallback((r: LevelResult) => {
    const id = String(getLevel(r.levelIndex).id), prev = progress.levels[id];
    const rec = { best: Math.max(prev?.best ?? 0, r.score), stars: Math.max(prev?.stars ?? 0, r.stars), notes: Math.max(prev?.notes ?? 0, r.notes), time: prev ? Math.min(prev.time, r.time) : r.time,
      grallas: Array.from(new Set([...(prev?.grallas ?? []), ...r.grallas])) };
    const next: Progress = { unlocked: Math.min(LEVEL_COUNT, Math.max(progress.unlocked, r.levelIndex + 2)), levels: { ...progress.levels, [id]: rec } };
    setProgress(next); saveProgress(next); setNewRecord(!prev || r.score > prev.best); setResult(r); setScreen("result");
    post(r.score, r.levelIndex, { stars: r.stars, notes: r.notes, kills: r.kills, grallas: r.grallas.length, won: true, time: Math.round(r.time) });
  }, [progress, post]);

  const onGameOver = useCallback((e: Extract<EngineEvent, { type: "gameover" }>) => {
    setOver(e); setScreen("gameover"); post(e.score, e.levelIndex, { notes: e.notes, kills: e.kills, won: false, time: Math.round(e.time) });
  }, [post]);

  const touchOn = settings.touch === "on" || (settings.touch === "auto" && coarse);
  const hasProgress = Object.keys(progress.levels).length > 0;

  return (
    <div ref={containerRef} onPointerDown={wake} className={`${styles.gameContainer} ${pseudoFs ? styles.pseudoFullscreen : ""}`}>
      <div className={styles.stage}>
        {screen !== "game" && (
          <div className={santesStyles.floatCtl}>
            {user ? (
              <span className={santesStyles.navChip} title="Progrés sincronitzat amb el teu compte NEXORA">
                <i className={santesStyles.navDot} /> <span className={santesStyles.navChipName}>{user.name.split(" ")[0]}</span>
              </span>
            ) : (
              <a href="/login?next=/games/gegants-bros" className={santesStyles.navChip} title="Mode convidat: el progrés no se sincronitza">Entrar</a>
            )}
            <button type="button" className={santesStyles.navIconBtn} onClick={toggleFs} aria-label={isFs ? "Salir de pantalla completa" : "Pantalla completa"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{isFs ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}</svg>
            </button>
          </div>
        )}
        {screen === "title" && <TitleScreen hasProgress={hasProgress} onPlay={() => setScreen("levels")} onConfig={() => setScreen("config")} onTutorial={() => setScreen("tutorial")} onMenu={() => setScreen("menu")} />}
        {screen === "menu" && <GameMenuScreen onBack={() => setScreen("title")} onTutorial={() => setScreen("tutorial")} onConfig={() => setScreen("config")} />}
        {screen === "characters" && <CharactersScreen levelId={String(getLevel(characterMapIndex).id)} onBack={() => setScreen("levels")} onSelected={(id) => { setSelectedCharacter(id); setScreen("levels"); }} />}
        {screen === "tutorial" && <TutorialScreen keys={keys} onBack={() => setScreen("title")} />}
        {screen === "levels" && <LevelSelectScreen progress={progress} onBack={() => setScreen("title")} onPlay={play} onCharacters={(i) => { setCharacterMapIndex(i); setScreen("characters"); }} />}
        {screen === "profile" && <div className={santesStyles.panelScreen}><ProfilePanel /></div>}
        {screen === "leaderboard" && <div className={santesStyles.panelScreen}><LeaderboardPanel /></div>}
        {screen === "shop" && (
          <div className={santesStyles.panelScreen}>
            <ShopScreen />
          </div>
        )}
        {screen === "missions" && <div className={santesStyles.panelScreen}><MissionsPanel /></div>}
        {screen === "config" && <ConfigScreen keys={keys} settings={settings} onKeys={changeKeys} onSettings={changeSettings} onResetProgress={resetProgress} onBack={() => setScreen("title")} />}
        {screen === "game" && (
          <GameScreen key={gameKey} levelIndex={levelIndex} characterId={selectedCharacter} keys={keys} settings={settings} audio={audio} touchOn={touchOn} fullscreen={isFs} onToggleFs={toggleFs}
            onComplete={onComplete} onGameOver={onGameOver} onExit={() => setScreen("levels")} />
        )}
        {screen === "result" && result && (
          <ResultScreen result={result} levelName={getLevel(result.levelIndex).name} newRecord={newRecord} loggedIn={!!user}
            onNext={() => play(Math.min(LEVEL_COUNT - 1, result.levelIndex + 1))} onRetry={() => play(result.levelIndex)} onLevels={() => setScreen("levels")} />
        )}
        {screen === "gameover" && over && (
          <GameOverScreen score={over.score} notes={over.notes} kills={over.kills} levelName={getLevel(over.levelIndex).name} onRetry={() => play(over.levelIndex)} onLevels={() => setScreen("levels")} />
        )}
      </div>
      {screen !== "title" && screen !== "game" && (
        <nav className={santesStyles.navBar} aria-label="Menú de Gegants Bros">
          {TABS.map((tab) => {
            const active = tab.id === "levels" ? ["levels", "menu", "result", "gameover"].includes(screen) : screen === tab.id;
            return <button key={tab.id} type="button" aria-current={active ? "page" : undefined}
              className={`${santesStyles.navItem} ${active ? santesStyles.active : ""}`}
              onClick={() => {
                if (tab.id === "levels") setScreen("levels");
                else if (tab.id === "characters") { setCharacterMapIndex(levelIndex); setScreen("characters"); }
                else if (tab.id === "config") setScreen("config");
                else setScreen(tab.id);
              }}>
              <NavIconView name={tab.icon} /><span>{tab.label}</span>
            </button>;
          })}
        </nav>
      )}
    </div>
  );
}
