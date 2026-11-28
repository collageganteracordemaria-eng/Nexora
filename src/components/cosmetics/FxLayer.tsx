"use client";

import { useEffect, useRef } from "react";

/**
 * Efectes visuals sobre tota la web (només el que l'usuari ha comprat i activat).
 * Llegeix <html data-nx-effect="stars|sparks|confetti|fireflies"> i dibuixa en un únic <canvas>
 * fix, sense captar el ratolí (pointer-events: none). No es mou si el sistema demana menys moviment.
 */
type Kind = "star" | "dot" | "glow" | "paper";
interface Particle {
  kind: Kind; x: number; y: number; vx: number; vy: number;
  life: number; max: number; size: number; rot: number; vr: number; color: string; phase: number;
}

const FESTA = ["#ff2e40", "#f1bb36", "#e2b252", "#ff708a", "#78c88c", "#ffffff"];

function rgbVar(name: string, fallback: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const [r, g, b] = raw.split(/\s+/).map(Number);
  return Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b) ? `rgb(${r}, ${g}, ${b})` : fallback;
}

export function FxLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let effect = root.getAttribute("data-nx-effect");
    let raf = 0;
    let parts: Particle[] = [];
    let w = 0, h = 0;
    let lastX = -999, lastY = -999;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    function starPath(x: number, y: number, r: number, rot: number) {
      ctx!.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = rot + (Math.PI / 5) * i - Math.PI / 2;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        if (i === 0) ctx!.moveTo(px, py); else ctx!.lineTo(px, py);
      }
      ctx!.closePath();
    }

    /* ---------- generadors ---------- */
    const onMove = (e: PointerEvent) => {
      if (effect !== "stars" || reduce) return;
      if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 14) return;
      lastX = e.clientX; lastY = e.clientY;
      const colors = [rgbVar("--amber", "#f1bb36"), rgbVar("--violet", "#ff2e40"), "#ffffff"];
      parts.push({ kind: "star", x: e.clientX, y: e.clientY, vx: rand(-0.5, 0.5), vy: rand(0.2, 1), life: 0, max: rand(34, 52), size: rand(5, 11), rot: rand(0, 6), vr: rand(-0.08, 0.08), color: colors[Math.floor(Math.random() * colors.length)], phase: 0 });
      if (parts.length > 160) parts.splice(0, parts.length - 160);
    };

    const onDown = (e: PointerEvent) => {
      if (effect !== "confetti" || reduce) return;
      const palette = [...FESTA, rgbVar("--violet", "#ff2e40"), rgbVar("--cyan", "#e2b252")];
      for (let i = 0; i < 38; i++) {
        const a = rand(0, Math.PI * 2), s = rand(2.5, 8);
        parts.push({ kind: "paper", x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, life: 0, max: rand(70, 120), size: rand(5, 10), rot: rand(0, 6), vr: rand(-0.3, 0.3), color: palette[Math.floor(Math.random() * palette.length)], phase: rand(0, 6) });
      }
      if (parts.length > 400) parts.splice(0, parts.length - 400);
    };

    const spawnAmbient = () => {
      if (reduce) return;
      if (effect === "sparks" && parts.length < 70 && Math.random() < 0.55) {
        parts.push({ kind: "dot", x: rand(0, w), y: h + 8, vx: rand(-0.3, 0.3), vy: -rand(0.7, 2.3), life: 0, max: rand(120, 260), size: rand(1.2, 3.4), rot: 0, vr: 0, color: Math.random() < 0.5 ? "#ff7a2f" : "#ffc247", phase: rand(0, 6) });
      }
      if (effect === "fireflies" && parts.length < 30 && Math.random() < 0.08) {
        parts.push({ kind: "glow", x: rand(0, w), y: rand(0, h), vx: rand(-0.25, 0.25), vy: rand(-0.25, 0.25), life: 0, max: rand(420, 900), size: rand(2.2, 4.2), rot: 0, vr: 0, color: Math.random() < 0.5 ? "#f6e27a" : "#a8e66b", phase: rand(0, 6) });
      }
    };

    /* ---------- dibuix ---------- */
    const tick = () => {
      raf = requestAnimationFrame(tick);
      frame++;
      ctx.clearRect(0, 0, w, h);
      spawnAmbient();
      ctx.globalCompositeOperation = effect === "sparks" || effect === "fireflies" ? "lighter" : "source-over";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        if (p.life > p.max || p.y > h + 40 || p.x < -40 || p.x > w + 40) { parts.splice(i, 1); continue; }
        const t = p.life / p.max;
        if (p.kind === "paper") { p.vy += 0.2; p.vx *= 0.985; }
        if (p.kind === "dot") p.vx += Math.sin((p.life + p.phase * 20) / 22) * 0.02;
        if (p.kind === "glow") { p.vx += Math.sin((p.life + p.phase * 50) / 60) * 0.01; p.vy += Math.cos((p.life + p.phase * 50) / 70) * 0.01; }
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;

        if (p.kind === "star") {
          ctx.globalAlpha = 1 - t; ctx.fillStyle = p.color;
          starPath(p.x, p.y, p.size * (1 - t * 0.5), p.rot); ctx.fill();
        } else if (p.kind === "dot") {
          ctx.globalAlpha = (1 - t) * (0.6 + 0.4 * Math.sin(p.life / 5 + p.phase));
          ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "glow") {
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(p.life / 45 + p.phase));
          const fade = Math.min(1, t * 6, (1 - t) * 6);
          ctx.globalAlpha = pulse * fade;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 5);
          g.addColorStop(0, p.color); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.globalAlpha = Math.min(1, (1 - t) * 2);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color; ctx.scale(1, Math.abs(Math.cos(p.life / 6 + p.phase)) * 0.8 + 0.2);
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // sense partícules ni efecte: atura el bucle fins que calgui
      if (!effect && parts.length === 0) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, w, h); }
    };

    const start = () => { if (!raf && effect && !reduce) raf = requestAnimationFrame(tick); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; parts = []; ctx.clearRect(0, 0, w, h); };

    const observer = new MutationObserver(() => {
      const next = root.getAttribute("data-nx-effect");
      if (next === effect) return;
      effect = next; parts = [];
      if (effect) start(); else stop();
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-nx-effect"] });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", resize);
    start();

    return () => {
      observer.disconnect(); stop();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="nx-fx-canvas" aria-hidden="true" />;
}