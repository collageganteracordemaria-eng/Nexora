"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import styles from "../css/SantesTiles.module.css";
import { SantesTilesEngine } from "../engine/engine";
import type { EngineResult } from "../engine/engine";
import { buildKeyMap, loadKeyConfig } from "../storage/storage";
import type { SpeedKey } from "../storage/storage";
import type { SantesSong } from "@/types/santes-tiles";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface GameScreenProps {
  song: SantesSong;
  isEx: boolean;
  speed: SpeedKey;
  playbackSpeed?: number;
  onExit: () => void;
  onFinish: (result: EngineResult) => void;
}

function formatKeyLabel(key: string) {
  const map: Record<string, string> = {
    ArrowLeft: '← Fletxa', ArrowRight: '→ Fletxa',
    ArrowUp: '↑ Fletxa', ArrowDown: '↓ Fletxa', ' ': 'Espai',
  };
  return map[key] || key.toUpperCase();
}

export function GameScreen({ song, isEx, speed, playbackSpeed = 1, onExit, onFinish }: GameScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);
  const livesRef = useRef<HTMLDivElement>(null);
  const accRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const feedbackHostRef = useRef<HTMLDivElement>(null);
  const laneRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null, null]);
  const engineRef = useRef<SantesTilesEngine | null>(null);
  // Qué "dedos/teclas" mantienen pulsado cada carril. Una tecla larga solo se suelta
  // cuando ya no queda ninguna fuente (teclado, ratón o dedo) pulsando ese carril.
  const sourcesRef = useRef<Set<string>[]>([new Set(), new Set(), new Set(), new Set()]);
  const pointerLanesRef = useRef<Map<number, number>>(new Map());
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const [paused, setPaused] = useState(false);
  const [laneLabels, setLaneLabels] = useState(['A / ←', 'S / ↓', 'D / →', 'W / ↑']);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const cfg = loadKeyConfig();
    setLaneLabels(
      [cfg.lane0, cfg.lane1, cfg.lane2, cfg.lane3].map((keys) =>
        keys.filter(Boolean).map(formatKeyLabel).join(' / ')
      )
    );
  }, []);

  // ANTI-SELECCIÓN / MENÚ "Copiar, Seleccionar todo" EN MÓVIL.
  // El CSS (user-select: none) no basta: al mantener el dedo (nota larga) el navegador
  // dispara su long-press nativo (selección + menú contextual) y además cancela el
  // puntero (pointercancel), soltando la nota. e.preventDefault() en pointerdown NO lo
  // evita en táctil; hay que cortar touchstart (no pasivo), contextmenu y selectstart.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const body = document.body;
    const html = document.documentElement;

    const props: Array<[HTMLElement, string, string]> = [
      [body, 'user-select', 'none'],
      [body, '-webkit-user-select', 'none'],
      [body, '-webkit-touch-callout', 'none'],
      [body, 'overscroll-behavior', 'none'],
      [html, 'overscroll-behavior', 'none'],
    ];
    const prev = props.map(([el, k]) => el.style.getPropertyValue(k));
    props.forEach(([el, k, v]) => el.style.setProperty(k, v));

    const clearSelection = () => {
      const sel = window.getSelection?.();
      if (sel && !sel.isCollapsed) sel.removeAllRanges();
    };
    clearSelection();

    const block = (e: Event) => { e.preventDefault(); };

    // Solo bloqueamos el touch sobre la zona de juego y los carriles; los botones
    // normales (pausa, salir, continuar) siguen recibiendo su click.
    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const inPlayZone = target.closest('[data-play-zone]');
      if (!inPlayZone) return;
      const btn = target.closest('button');
      if (btn && !btn.hasAttribute('data-lane')) return;
      if (e.cancelable) e.preventDefault();
    };

    root.addEventListener('contextmenu', block);
    root.addEventListener('selectstart', block);
    root.addEventListener('dragstart', block);
    root.addEventListener('touchstart', onTouchStart, { passive: false });
    document.addEventListener('selectionchange', clearSelection);

    return () => {
      root.removeEventListener('contextmenu', block);
      root.removeEventListener('selectstart', block);
      root.removeEventListener('dragstart', block);
      root.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('selectionchange', clearSelection);
      props.forEach(([el, k], i) => {
        if (prev[i]) el.style.setProperty(k, prev[i]);
        else el.style.removeProperty(k);
      });
    };
  }, []);

  const handleExit = useCallback(() => {
    engineRef.current?.destroy();
    engineRef.current = null;
    onExit();
  }, [onExit]);

  const pressLane = useCallback((lane: number, source: string) => {
    sourcesRef.current[lane].add(source);
    engineRef.current?.tapLane(lane);
  }, []);

  const releaseLane = useCallback((lane: number, source: string) => {
    const sources = sourcesRef.current[lane];
    sources.delete(source);
    if (sources.size === 0) engineRef.current?.releaseLane(lane);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Guarda de ciclo de vida: en modo desarrollo, React monta -> limpia
    // -> vuelve a montar este efecto para detectar fugas (Strict Mode).
    // Si una llamada a tryStart() programada por la PRIMERA pasada llega
    // a disparar DESPUÉS de que esa pasada ya se limpió, sin esta guarda
    // arrancaría un segundo motor "zombi": sin listener de teclado propio
    // (ese sí se quita en el cleanup), pero escribiendo igualmente
    // fallos sobre el mismo HUD compartido -- eso es lo que causaba
    // perder corazones aunque la pulsación real sí acertara.
    let cancelled = false;

    const engine = new SantesTilesEngine(
      {
        canvas: canvasRef.current,
        audio: null,
        video: videoRef.current,
        scoreEl: scoreRef.current,
        comboEl: comboRef.current,
        livesEl: livesRef.current,
        accEl: accRef.current,
        progressFillEl: progressRef.current,
        laneEls: laneRefs.current,
        feedbackHost: feedbackHostRef.current,
      },
      onFinish,
      (message) => setNotice(message),
      (isPaused) => setPaused(isPaused)
    );
    engineRef.current = engine;

    const area = canvasRef.current.parentElement;
    let started = false;

    function tryStart() {
      if (cancelled || started || !canvasRef.current) return;
      const ready = engine.resize();
      if (ready) {
        started = true;
        engine.start(song, isEx, speed, playbackSpeed);
      }
    }

    const observer = area && typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => tryStart())
      : null;
    if (area && observer) observer.observe(area);

    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(tryStart);
      rafIds.push(raf2);
    });
    const rafIds: number[] = [raf1];
    const fallbackTimer = setTimeout(tryStart, 300);

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    const keyMap = buildKeyMap(loadKeyConfig());
    const held = new Set<string>();
    const sources = sourcesRef.current;
    const onKeyDown = (e: KeyboardEvent) => {
      if (cancelled) return;
      if (e.code === 'Space') { e.preventDefault(); engine.togglePause(); return; }
      if (e.code === 'Escape') { e.preventDefault(); handleExit(); return; }
      if (held.has(e.key)) return;
      held.add(e.key);
      const lane = keyMap[e.key];
      if (lane !== undefined) { e.preventDefault(); sources[lane].add('k:' + e.key); engine.tapLane(lane); }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      held.delete(e.key);
      const lane = keyMap[e.key];
      if (lane === undefined) return;
      sources[lane].delete('k:' + e.key);
      if (sources[lane].size === 0) engine.releaseLane(lane);
    };
    // Si la ventana pierde el foco no llegarán los keyup: se sueltan las teclas largas.
    const onBlur = () => {
      held.clear();
      sources.forEach((s) => s.clear());
      pointerLanesRef.current.clear();
      engine.releaseAll();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      cancelled = true;
      observer?.disconnect();
      rafIds.forEach((id) => cancelAnimationFrame(id));
      clearTimeout(fallbackTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const togglePause = () => {
    engineRef.current?.togglePause();
  };

  // Las fichas se pueden tocar/mantener directamente sobre el tablero (ratón o táctil),
  // como en Piano Tiles. Mantén pulsado para completar una tecla larga.
  const laneFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return -1;
    const x = (e.clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(3, Math.floor(x * 4)));
  };

  const onBoardPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (paused) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const lane = laneFromPointer(e);
    if (lane < 0) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    pointerLanesRef.current.set(e.pointerId, lane);
    pressLane(lane, 'p' + e.pointerId);
  };

  const onBoardPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const lane = pointerLanesRef.current.get(e.pointerId);
    if (lane === undefined) return;
    pointerLanesRef.current.delete(e.pointerId);
    releaseLane(lane, 'p' + e.pointerId);
  };

  return (
    <div ref={rootRef} className={styles.screenGame}>
      <video ref={videoRef} className={styles.gameVideoBg} muted loop playsInline disablePictureInPicture controlsList="nodownload noplaybackrate noremoteplayback" />
      <div className={styles.gameOverlay} />
      <div className={styles.gameUi}>
        <div className={styles.gameHud}>
          <div className={styles.hudLeft}>
            <div className={styles.hudSong}>{song.title.toUpperCase()}{playbackSpeed > 1 ? ` · ${playbackSpeed}×` : isEx ? ' · EX' : ''}</div>
            <div className={styles.hudScore} ref={scoreRef}>0</div>
          </div>
          <div className={styles.hudRight}>
            <div className={styles.hudLives} ref={livesRef}>{'♥'.repeat(song.vidas)}</div>
            <div className={styles.hudCombo} ref={comboRef} />
            <div className={styles.hudAccuracy} ref={accRef} />
          </div>
          <div className={styles.hudControls}>
            <button onClick={togglePause}>{paused ? '▶' : '⏸'}</button>
            <button onClick={handleExit}>✕</button>
          </div>
        </div>

        <div className={styles.progressBar}><div className={styles.progressFill} ref={progressRef} /></div>

        <div
          className={styles.canvasArea}
          data-play-zone
          style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
          onPointerDown={onBoardPointerDown}
          onPointerUp={onBoardPointerUp}
          onPointerCancel={onBoardPointerUp}
        >
          <canvas ref={canvasRef} className={styles.gameCanvas} />
          <div ref={feedbackHostRef} className={styles.feedbackHost} />
          {notice && (
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.75)',
                border: '1px solid rgba(200,168,75,0.4)',
                color: '#f0d484',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 13,
                zIndex: 40,
                pointerEvents: 'none',
              }}
            >
              {notice}
            </div>
          )}
          {paused && (
            <div className={`${styles.pauseOverlay} ${styles.active}`}>
              <h2>⏸ {tr("PAUSA")}</h2>
              <button onClick={togglePause}>▶ {tr("Continuar")}</button>
              <button onClick={handleExit}>✕ {tr("Sortir")}</button>
            </div>
          )}
        </div>

        <div className={styles.laneBar} data-play-zone>
          {[0, 1, 2, 3].map((lane) => (
            <button
              key={lane}
              ref={(el) => { laneRefs.current[lane] = el; }}
              className={styles.laneTap}
              data-lane
              style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
              onPointerDown={(e) => {
                e.preventDefault();
                try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
                pressLane(lane, 'b' + e.pointerId);
              }}
              onPointerUp={(e) => releaseLane(lane, 'b' + e.pointerId)}
              onPointerCancel={(e) => releaseLane(lane, 'b' + e.pointerId)}
            >
              <span className={styles.kt}>{laneLabels[lane]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}