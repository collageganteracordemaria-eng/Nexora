"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import s from "../css/GegantsRunner.module.css";
import type { GigantDef, RecorregutDef } from "../data/data";
import { RunnerEngine, type HudState, type RunnerResult } from "../engine/engine";

interface Props {
  gigant: GigantDef;
  recorregut: RecorregutDef;
  onGameOver: (r: RunnerResult) => void;
  onExit: () => void;
}

export default function GameScreen({ gigant, recorregut, onGameOver, onExit }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const gameOverRef = useRef(onGameOver);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const [pausa, setPausa] = useState(false);
  const [hud, setHud] = useState<HudState>({
    puntuacio: 0,
    monedes: 0,
    vides: gigant.vidas,
    videsMax: gigant.vidas,
    velocitat: 0,
    distancia: 0,
  });

  useEffect(() => {
    gameOverRef.current = onGameOver;
  }, [onGameOver]);

  const alternarPausa = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.isPaused()) {
      engine.resume();
      setPausa(false);
    } else {
      engine.pause();
      setPausa(true);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new RunnerEngine(canvas, {
      gigant,
      recorregut,
      onHud: setHud,
      onGameOver: (r) => gameOverRef.current(r),
    });
    engineRef.current = engine;
    engine.start();

    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);

    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          engine.moveLeft();
          e.preventDefault();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          engine.moveRight();
          e.preventDefault();
          break;
        case "ArrowUp":
        case "w":
        case "W":
        case " ":
          engine.jump();
          e.preventDefault();
          break;
        case "ArrowDown":
        case "s":
        case "S":
          engine.slide();
          e.preventDefault();
          break;
        case "p":
        case "P":
        case "Escape":
          alternarPausa();
          break;
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [gigant, recorregut, alternarPausa]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchRef.current;
    const engine = engineRef.current;
    touchRef.current = null;
    if (!start || !engine) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
      engine.jump(); // toc = salt
    } else if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) engine.moveRight();
      else engine.moveLeft();
    } else if (dy < 0) {
      engine.jump();
    } else {
      engine.slide();
    }
  };

  return (
    <div className={s.canvasWrap} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <canvas ref={canvasRef} className={s.canvas} />

      <div className={s.hud}>
        <div className={s.hudBox}>
          <div className={s.hudScore}>{hud.puntuacio}</div>
          <div className={s.hudSmall}>
            {hud.distancia} m · {hud.velocitat} km/h
          </div>
        </div>
        <div className={s.hudBox}>
          <div className={s.hearts} aria-label={`${hud.vides} vides`}>
            {Array.from({ length: hud.videsMax }, (_, i) => (i < hud.vides ? "❤️" : "🖤")).join("")}
          </div>
          <div className={s.hudSmall}>Caramels: {hud.monedes}</div>
        </div>
        <button className={s.pauseBtn} onClick={alternarPausa} aria-label="Pausa">
          ❚❚
        </button>
      </div>

      {pausa && (
        <div className={s.overlay}>
          <h2 className={s.heading}>Pausa</h2>
          <div className={s.btnRow}>
            <button className={s.btn} onClick={alternarPausa}>
              Continuar
            </button>
            <button className={s.btnGhost} onClick={onExit}>
              Abandonar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}