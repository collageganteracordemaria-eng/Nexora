"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "../css/GegantsBros.module.css";
import { getLevel } from "../data/levels";
import { loadAssets } from "../engine/assets";
import type { GameAudio } from "../engine/audio";
import { GameEngine, type EngineEvent, type LevelResult } from "../engine/engine";
import { normKey, type Action, type KeyMap, type Settings } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface Props {
  levelIndex: number; characterId: string; keys: KeyMap; settings: Settings; audio: GameAudio; touchOn: boolean; fullscreen: boolean;
  onToggleFs: () => void; onComplete: (r: LevelResult) => void;
  onGameOver: (e: Extract<EngineEvent, { type: "gameover" }>) => void; onExit: () => void;
}

export function GameScreen({ levelIndex, characterId, keys, settings, audio, touchOn, fullscreen, onToggleFs, onComplete, onGameOver, onExit }: Props) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), eng = useRef<GameEngine | null>(null);
  const [progress, setProgress] = useState(0), [ready, setReady] = useState(false), [paused, setPaused] = useState(false), [run, setRun] = useState(0), [error, setError] = useState("");
  const cb = useRef({ onComplete, onGameOver }); cb.current = { onComplete, onGameOver };
  const live = useRef({ keys, settings }); live.current = { keys, settings };

  const fit = useCallback(() => {
    const w = wrap.current, c = cv.current, e = eng.current; if (!w || !c || !e) return;
    const cw = w.clientWidth, ch = w.clientHeight; if (!cw || !ch) return;
    const bw = Math.min(cw, (ch * 16) / 9), bh = bw * 9 / 16;
    c.style.width = `${bw}px`; c.style.height = `${bh}px`;
    e.resize(bw, bh, Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2));
  }, []);

  useEffect(() => {
    let cancelled = false; setReady(false); setProgress(0); setPaused(false); setError("");
    (async () => {
      try {
        try { await Promise.race([document.fonts?.load('700 20px "Cinzel"'), new Promise((r) => setTimeout(r, 800))]); } catch { /* sin fuentes */ }
        const assets = await loadAssets(getLevel(levelIndex).theme, setProgress);
        if (cancelled || !cv.current) return;
        const e = new GameEngine(cv.current, assets, live.current.keys, audio, live.current.settings, levelIndex, (ev) => {
          if (ev.type === "complete") cb.current.onComplete(ev.result);
          else if (ev.type === "gameover") cb.current.onGameOver(ev);
          else if (ev.type === "pause") setPaused(ev.paused);
        }, undefined, characterId);
        eng.current = e; fit(); e.start(); setReady(true);
      } catch (err) { if (!cancelled) setError(err instanceof Error ? err.message : "Error"); }
    })();
    return () => { cancelled = true; eng.current?.stop(); eng.current = null; };
  }, [levelIndex, characterId, run, audio, fit]);

  useEffect(() => { if (eng.current) { eng.current.keys = keys; eng.current.settings = settings; } }, [keys, settings, ready]);

  useEffect(() => {
    const ro = new ResizeObserver(fit); if (wrap.current) ro.observe(wrap.current);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [fit, ready]);

  useEffect(() => {
    const all = (): string[] => Object.values(live.current.keys).flat().filter(Boolean);
    const down = (ev: KeyboardEvent) => {
      const e = eng.current; if (!e) return; const k = normKey(ev.key);
      if (all().includes(k) || [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.key)) ev.preventDefault();
      audio.resume(); (document.activeElement as HTMLElement | null)?.blur?.();
      if (e.paused) { if (live.current.keys.pause.includes(k) && !ev.repeat) { e.clearInput(); e.setPaused(false); } return; }
      e.keyEvent(true, ev.key);
    };
    const up = (ev: KeyboardEvent) => eng.current?.keyEvent(false, ev.key);
    const blur = () => eng.current?.clearInput();
    const vis = () => { if (document.hidden) eng.current?.setPaused(true); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur); document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); document.removeEventListener("visibilitychange", vis); };
  }, [audio]);

  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(orientation: portrait) and (pointer: coarse)");
    const check = () => { setPortrait(mq.matches); if (mq.matches) { eng.current?.clearInput(); eng.current?.setPaused(true); } };
    check(); mq.addEventListener("change", check);
    return () => mq.removeEventListener("change", check);
  }, [ready]);

  const hold = (a: Action) => ({
    onLostPointerCapture: () => { if (eng.current) eng.current.touch[a] = false; },
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); audio.resume(); if (eng.current) eng.current.touch[a] = true; },
    onPointerUp: () => { if (eng.current) eng.current.touch[a] = false; },
    onPointerCancel: () => { if (eng.current) eng.current.touch[a] = false; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div className={`${styles.screen} ${styles.gameScreen}`}>
      <div className={styles.canvasArea} ref={wrap}>
        <canvas ref={cv} className={styles.gameCanvas} aria-label="Gegants Bros" />
      </div>
      {!ready && (
        <div className={styles.loading}>
          <div><div className={styles.loadTxt}>{error ? error : tr("Carregant")}</div>
            {!error && <div className={styles.loadBar}><div className={styles.loadFill} style={{ width: `${Math.round(progress * 100)}%` }} /></div>}
            {error && <button className={styles.btnPrimary} style={{ marginTop: 16 }} onClick={() => setRun((r) => r + 1)}>{tr("REINTENTAR")}</button>}</div>
        </div>
      )}
      {ready && (
        <div className={styles.hudBtns}>
          <button type="button" aria-label="Pausa" onClick={() => eng.current?.setPaused(true)}>❚❚</button>
          <button type="button" aria-label={fullscreen ? "Sortir de pantalla completa" : "Pantalla completa"} onClick={onToggleFs}>{fullscreen ? "🗗" : "⛶"}</button>
        </div>
      )}
      {ready && touchOn && !paused && (
        <div className={styles.touchPad}>
          <div className={styles.slotPad}>{(["slot1", "slot2", "slot3"] as Action[]).map((a, i) => <button key={a} className={`${styles.tBtn} ${styles.small}`} {...hold(a)} aria-label={`Objecte ${i + 1}`}>{i + 1}</button>)}</div>
          <div className={styles.touchGroup}><button className={styles.tBtn} {...hold("left")} aria-label="Esquerra">◀</button><button className={styles.tBtn} {...hold("right")} aria-label="Dreta">▶</button></div>
          <div className={styles.actPad}>
            <button className={`${styles.tBtn} ${styles.small}`} {...hold("down")} aria-label="Tabal">🥁</button>
            <button className={`${styles.tBtn} ${styles.small}`} {...hold("run")} aria-label="Córrer">⚡</button>
            <button className={`${styles.tBtn} ${styles.small}`} {...hold("fire")} aria-label="Foc">🔥</button>
            <button className={`${styles.tBtn} ${styles.small}`} {...hold("special")} aria-label="Habilitat especial">✨</button>
            <button className={`${styles.tBtn} ${styles.big}`} {...hold("jump")} aria-label="Saltar">⤒</button>
          </div>
        </div>
      )}
      {portrait && (
        <div className={styles.rotateHint}>
          <span>📱↻</span>
          <p>{tr("Gira el mòbil per jugar")}</p>
          <button className={styles.btnPrimary} onClick={onExit}>{tr("SORTIR ALS NIVELLS")}</button>
        </div>
      )}
      {paused && (
        <div className={styles.pauseOverlay}>
          <h2>{tr("PAUSA")}</h2>
          <button className={styles.btnPrimary} onClick={() => { eng.current?.clearInput(); eng.current?.setPaused(false); }}>{tr("CONTINUAR")}</button>
          <button className={styles.btnPrimary} onClick={() => setRun((r) => r + 1)}>{tr("REINICIAR NIVELL")}</button>
          <button className={styles.btnPrimary} onClick={onExit}>{tr("SORTIR ALS NIVELLS")}</button>
        </div>
      )}
    </div>
  );
}
