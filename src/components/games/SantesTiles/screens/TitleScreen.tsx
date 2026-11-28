"use client";

import { useEffect, useRef } from "react";
import styles from "../css/SantesTiles.module.css";

import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface TitleScreenProps {
  onPlay: () => void;
  onConfig: () => void;
  onTutorial: () => void;
  onMissions: () => void;
}

export function TitleScreen({ onPlay, onConfig, onTutorial, onMissions }: TitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let W = 0, H = 0;
    let pts: { x: number; y: number; vx: number; vy: number; r: number; a: number }[] = [];
    let confetti: { x: number; y: number; vx: number; vy: number; rot: number; drot: number; col: string; w: number; h: number }[] = [];
    const colors = ['#c8a84b', '#e8002d', '#1a3a6e', '#006633', '#fff', '#ff8800'];
    let raf = 0;

    function resize() {
      W = c!.width = c!.offsetWidth || 680;
      H = c!.height = c!.offsetHeight || 620;
      pts = Array.from({ length: 50 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.5, a: Math.random() * 0.6 + 0.1,
      }));
      confetti = Array.from({ length: 35 }, () => ({
        x: Math.random() * W, y: Math.random() * H - H,
        vx: (Math.random() - 0.5) * 1.2, vy: Math.random() * 1.8 + 0.8,
        rot: Math.random() * 360, drot: (Math.random() - 0.5) * 4,
        col: colors[Math.floor(Math.random() * colors.length)],
        w: 5 + Math.random() * 8, h: 3 + Math.random() * 5,
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function frame() {
      ctx!.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(200,168,75,${p.a})`; ctx!.fill();
      }
      for (const piece of confetti) {
        piece.x += piece.vx; piece.y += piece.vy; piece.rot += piece.drot;
        if (piece.y > H + 20) { piece.y = -20; piece.x = Math.random() * W; }
        ctx!.save(); ctx!.translate(piece.x, piece.y); ctx!.rotate((piece.rot * Math.PI) / 180);
        ctx!.fillStyle = piece.col + 'bb';
        ctx!.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h); ctx!.restore();
      }
      raf = requestAnimationFrame(frame);
    }
    frame();

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <div className={styles.screenTitle}>
      <div className={styles.titleBg} />
      <canvas ref={canvasRef} className={styles.titleParticles} />
      <div className={styles.titleContent}>
        <div className={styles.titleFesta}>{tr("Fes la teva cançó preferida")}</div>
        <div className={styles.titleMain}>SANTES<br /><span>TILES</span></div>
        <div className={styles.titleSub}>Gralles &amp; Tabals</div>
        <div className={styles.titleSub}>Santes Tiles</div>
        <div className={styles.titleDivider}><span>✦</span></div>
        <button className={styles.btnPrimary} onClick={onPlay}>{tr("JUGAR")}</button>
        <button className={styles.btnPrimary} onClick={onConfig}>{tr("CONFIGURA")}</button>
        <button className={styles.btnPrimary} onClick={onTutorial}>{tr("TUTORIAL")}</button>
        <div className={styles.titleKeys}>
          <span className={styles.keyPill}>A ←</span>
          <span className={styles.keyPill}>S ↓</span>
          <span className={styles.keyPill}>D →</span>
          <span className={styles.keyPill}>W ↑</span>
        </div>
      </div>
    </div>
  );
}