"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import "../css/santes-tiles-dynamic.css";
import styles from "../css/SantesTiles.module.css";
import { TitleScreen } from "./TitleScreen";
import { SongSelectScreen } from "./SongSelectScreen";
import { ConfigScreen } from "./ConfigScreen";
import { GameScreen } from "./GameScreen";
import { ResultScreen } from "./ResultScreen";
import { LeaderboardPanel } from "./LeaderboardPanel";
import { ProfilePanel } from "./ProfilePanel";
import { ShopPanel } from "./ShopPanel";
import { MissionsPanel } from "./MissionsPanel";
import type { SantesSong } from "@/types/santes-tiles";
import type { EngineResult } from "../engine/engine";
import type { SpeedKey } from "../storage/storage";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

type Screen = "title" | "select" | "config" | "game" | "result" | "profile" | "leaderboard" | "shop" | "missions";
type IconName = "music" | "trophy" | "user" | "gear" | "store" | "scroll";

const TABS: ReadonlyArray<{ id: "select" | "leaderboard" | "profile" | "config" | "shop" | "missions"; label: string; icon: IconName }> = [
  { id: "select", label: "Inici", icon: "music" },
  { id: "leaderboard", label: "Classificació", icon: "trophy" },
  { id: "profile", label: "Perfil", icon: "user" },
  { id: "config", label: "Configuració", icon: "gear" },
  { id: "shop", label: "Botiga", icon: "store" },
  { id: "missions", label: "Missions", icon: "scroll" },
];

function Icon({ name }: { name: IconName }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...common}>
      {name === "music" && <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />}
      {name === "trophy" && <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4M12 14v4M8 20h8" />}
      {name === "user" && <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21a8 8 0 0 1 16 0" />}
      {name === "gear" && <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>}
      {name === "store" && <path d="M3 9l2-5h14l2 5M3 9h18M4 9v11h16V9M9 20v-6h6v6" />}
      {name === "scroll" && <path d="M8 4h11v16H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h2zm0 0v13a3 3 0 0 1-3 3M11 9h5M11 13h5" />}
    </svg>
  );
}

export default function SantesTiles() {
  const [screen, setScreen] = useState<Screen>("title");
  const [screenBeforeConfig, setScreenBeforeConfig] = useState<Screen>("title");
  const [activeSong, setActiveSong] = useState<SantesSong | null>(null);
  const [isEx, setIsEx] = useState(false);
  const [ownedSongs, setOwnedSongs] = useState<string[]>([]);
  const [speed, setSpeed] = useState<SpeedKey>("normal");
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [result, setResult] = useState<EngineResult | null>(null);
  const [missionRewards, setMissionRewards] = useState<{ id: string; title: string; rewardCoins: number; trophy: string; titleReward?: string }[]>([]);
  const [gameTheme, setGameTheme] = useState("default");
  const [fullscreen, setFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const { user, token } = useAuth();
  const [profilePhoto, setProfilePhoto] = useState(user?.avatarUrl || user?.avatar || "");
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) { setProfilePhoto(""); return; }
    let active = true;
    const loadPhoto = () => api.get<{ profileAvatarUrl?: string; avatar?: string }>("/users/me", { token })
      .then((me) => { if (active) setProfilePhoto(me.profileAvatarUrl || me.avatar || user?.avatarUrl || user?.avatar || ""); })
      .catch(() => { if (active) setProfilePhoto(user?.avatarUrl || user?.avatar || ""); });
    loadPhoto();
    window.addEventListener("nexora:profile", loadPhoto);
    return () => { active = false; window.removeEventListener("nexora:profile", loadPhoto); };
  }, [token, user?.avatarUrl, user?.avatar]);

  useEffect(() => {
    const syncTheme = () => setGameTheme(localStorage.getItem("santes_theme") || "default");
    syncTheme(); window.addEventListener("santes:theme", syncTheme);
    return () => window.removeEventListener("santes:theme", syncTheme);
  }, []);

  useEffect(() => {
    if (!token) { setOwnedSongs([]); return; }
    api.get<{ inventory: { sku: string }[] }>("/economy/wallet", { token })
      .then(wallet => setOwnedSongs(wallet.inventory.map(item => item.sku.replace("santes-song-", ""))))
      .catch(() => setOwnedSongs([]));
  }, [token]);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (pseudoFullscreen) {
      setPseudoFullscreen(false);
      return;
    }
    const el = containerRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => setPseudoFullscreen(true));
    else setPseudoFullscreen(true); // iPhone / Safari sin Fullscreen API
  }, [pseudoFullscreen]);

  const openConfig = () => {
    setScreenBeforeConfig(screen === "config" ? "title" : screen);
    setScreen("config");
  };

  function handlePlay(song: SantesSong, ex: boolean, spd: SpeedKey, playback = 1) {
    setActiveSong(song);
    setIsEx(ex);
    setSpeed(spd);
    setPlaybackSpeed(playback);
    setScreen("game");
  }

  async function handleFinish(res: EngineResult) {
    setResult(res);
    setMissionRewards([]);
    setScreen("result");
    try {
      const saved = await api.post<{ missionRewards?: { id: string; title: string; rewardCoins: number; trophy: string; titleReward?: string }[] }>(
        "/games/sessions",
        { gameSlug: "santes-tiles", score: res.score, metadata: { totalNotes: res.totalNotes, perfectHits: res.perfectCount, maxCombo: res.maxCombo, song: res.song?.title, songId: res.song?.id, isEx: res.isEx, speedTier: res.playbackMultiplier, completed: res.completed, hitCount: res.hitCount, missCount: res.missCount } },
        { token },
      );
      setMissionRewards(saved.missionRewards || []);
    } catch {
      /* La partida local sigue disponible aunque la API no responda. */
    }
  }

  const activeTab = screen === "result" ? "select" : screen;
  const showNav = screen !== "game" && screen !== "title";
  const isFs = fullscreen || pseudoFullscreen;

  return (
    <div ref={containerRef} className={`${styles.gameContainer} ${pseudoFullscreen ? styles.pseudoFullscreen : ""} ${gameTheme === "gold" ? styles.themeGold : gameTheme === "forest" ? styles.themeForest : ""}`}>
      <div className={styles.stage}>
        {screen !== "game" && (
          <div className={styles.floatCtl}>
            {user ? (
              <span className={styles.navChip} title="Progreso sincronizado con tu cuenta NEXORA">
                <i className={styles.navDot} /> <span className={styles.navChipName}>{user.name.split(" ")[0]}</span>
              </span>
            ) : (
              <Link href="/login?next=/games/santes-tiles" className={styles.navChip} title="Modo invitado: el progreso no se guarda en tu cuenta">
                Entrar
              </Link>
            )}
            <button type="button" className={styles.navIconBtn} onClick={toggleFullscreen} aria-label={isFs ? "Salir de pantalla completa" : "Pantalla completa"} title={isFs ? "Salir de pantalla completa" : "Pantalla completa"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {isFs ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
              </svg>
            </button>
          </div>
        )}
        {screen === "title" && <TitleScreen onPlay={() => setScreen("select")} onConfig={openConfig} onTutorial={() => setScreen("select")} onMissions={() => setScreen("missions")} />}
        {screen === "select" && <SongSelectScreen onBack={() => setScreen("title")} onPlay={handlePlay} ownedSongs={ownedSongs} />}
        {screen === "config" && <ConfigScreen onBack={() => setScreen(screenBeforeConfig === "config" ? "title" : screenBeforeConfig)} />}
        {screen === "game" && activeSong && (
          <GameScreen song={activeSong} isEx={isEx} speed={speed} playbackSpeed={playbackSpeed} onExit={() => setScreen("select")} onFinish={handleFinish} />
        )}
        {screen === "profile" && <div className={styles.panelScreen}><ProfilePanel /></div>}
        {screen === "leaderboard" && <div className={styles.panelScreen}><LeaderboardPanel /></div>}
        {screen === "shop" && <div className={styles.panelScreen}><ShopPanel /></div>}
        {screen === "missions" && <div className={styles.panelScreen}><MissionsPanel /></div>}
        {screen === "result" && result && (
          <>
            <ResultScreen result={result} missionRewards={missionRewards} onMenu={() => setScreen("select")} onRetry={(tier) => handlePlay(result.song as SantesSong, result.isEx, speed, tier)} />
            {!user && (
              <p className={styles.pNote} style={{ position: "absolute", left: "50%", bottom: 14, transform: "translateX(-50%)", width: "calc(100% - 28px)" }}>
                Vols guardar rècords i aparèixer al rànquing? <Link href="/register?next=/games/santes-tiles">Crea el teu compte gratis</Link>.
              </p>
            )}
          </>
        )}
      </div>

      {showNav && (
        <nav className={styles.navBar} aria-label="Menú de Santes Tiles">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`${styles.navItem} ${activeTab === tab.id ? styles.active : ""}`}
              onClick={() => (tab.id === "config" ? openConfig() : setScreen(tab.id))}
            >
              {tab.id === "profile" && profilePhoto ? <img src={profilePhoto} alt="" className="h-5 w-5 rounded-full object-cover" /> : <Icon name={tab.icon} />}
              <span>{tr(tab.label)}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
