"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Mini Santes Tiles jugable en la portada. Al entrar se juega solo (modo demo);
 * en cuanto pulsas D F J K, o tocas un carril, tomas el control. Notas normales y una tecla larga.
 */
const COLORS = ["255 46 64", "232 228 218", "226 178 82", "255 112 138"];
const KEYS = ["d", "f", "j", "k"];
const BPM = 112;
const BEAT = 60 / BPM;
const FALL_TIME = 1.9; // segundos desde que aparece hasta la línea
const WIN_PERFECT = 0.07;
const WIN_GOOD = 0.14;
const WIN_MISS = 0.2;

// patrón de 16 compases: [lane, longitud en compases (0 = nota normal)]
const PATTERN: Array<[number, number] | null> = [
  [0, 0], [2, 0], [1, 0], [3, 0],
  [2, 0], null, [0, 0], [3, 0],
  [1, 2], null, [2, 0], [0, 0],
  [3, 0], [1, 0], [2, 0], [0, 0],
];

interface Note { t: number; lane: number; len: number; hit: boolean; missed: boolean; holding: boolean; done: boolean }
interface Burst { x: number; y: number; vx: number; vy: number; life: number; c: string }
interface Judge { lane: number; text: string; t: number; c: string }

function buildNotes(cycle: number): Note[] {
  const out: Note[] = [];
  PATTERN.forEach((p, i) => {
    if (!p) return;
    out.push({ t: (cycle * PATTERN.length + i) * BEAT, lane: p[0], len: p[1] * BEAT, hit: false, missed: false, holding: false, done: false });
  });
  return out;
}

export function HeroPlay() {
  const { t } = useLanguage();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef({ score: 0, combo: 0, best: 0, mode: "demo" as "demo" | "play" });
  const [hud, setHud] = useState({ score: 0, combo: 0, best: 0, mode: "demo" as "demo" | "play" });
  const pressRef = useRef<boolean[]>([false, false, false, false]);
  const inputRef = useRef<{ press: (lane: number) => void; release: (lane: number) => void }>({ press: () => {}, release: () => {} });
  const pointerLane = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let notes: Note[] = [...buildNotes(0), ...buildNotes(1)];
    let cycle = 2;
    let clock = -1.2; // tiempo de canción (s); negativo = cuenta atrás
    let last = performance.now();
    let visible = true;
    let raf = 0;
    let mode: "demo" | "play" = "demo";
    let lastInput = 0;
    let score = 0, combo = 0, best = 0;
    const bursts: Burst[] = [];
    const judges: Judge[] = [];
    const flash = [0, 0, 0, 0];
    let hudDirty = true;
    let hudAt = 0;

    const hitY = () => H - 70;
    const laneW = () => W / 4;
    const speed = () => (hitY() + 40) / FALL_TIME; // px/s

    const spawnBurst = (lane: number, c: string) => {
      const x = lane * laneW() + laneW() / 2;
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI - Math.PI;
        const v = 80 + Math.random() * 200;
        bursts.push({ x, y: hitY(), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.3, c });
      }
    };

    const judge = (lane: number, kind: "PERFECT" | "GREAT") => {
      combo++;
      if (combo > best) best = combo;
      score += (kind === "PERFECT" ? 300 : 150) * Math.min(combo, 8);
      judges.push({ lane, text: kind, t: 0, c: kind === "PERFECT" ? "241 187 54" : COLORS[lane] });
      spawnBurst(lane, COLORS[lane]);
      flash[lane] = 1;
      hudDirty = true;
    };
    const miss = (lane: number) => {
      if (combo > 0) hudDirty = true;
      combo = 0;
      judges.push({ lane, text: "MISS", t: 0, c: "150 146 138" });
    };

    const tryHit = (lane: number, byPlayer: boolean) => {
      let best: Note | null = null;
      let bd = Infinity;
      for (const n of notes) {
        if (n.lane !== lane || n.hit || n.missed) continue;
        const d = Math.abs(n.t - clock);
        if (d < bd && d <= WIN_GOOD) { bd = d; best = n; }
      }
      if (!best) { if (byPlayer) { flash[lane] = 0.5; } return; }
      best.hit = true;
      if (best.len > 0) best.holding = true;
      judge(lane, bd <= WIN_PERFECT ? "PERFECT" : "GREAT");
    };

    const releaseHold = (lane: number) => {
      for (const n of notes) {
        if (n.lane === lane && n.holding) {
          n.holding = false;
          if (clock >= n.t + n.len - 0.18) { n.done = true; judge(lane, "PERFECT"); }
          else { n.missed = true; n.done = true; miss(lane); }
        }
      }
    };

    inputRef.current = {
      press: (lane) => {
        if (mode === "demo") { mode = "play"; combo = 0; score = 0; hudDirty = true; }
        lastInput = performance.now();
        pressRef.current[lane] = true;
        tryHit(lane, true);
      },
      release: (lane) => {
        pressRef.current[lane] = false;
        releaseHold(lane);
      },
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const lane = KEYS.indexOf(e.key.toLowerCase());
      if (lane < 0 || !visible) return;
      inputRef.current.press(lane);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const lane = KEYS.indexOf(e.key.toLowerCase());
      if (lane >= 0) inputRef.current.release(lane);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = performance.now(); }, { threshold: 0.15 });
    io.observe(wrap);

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.lineTo(x + w, y + r); ctx.lineTo(x + w, y + h - r);
      ctx.lineTo(x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.lineTo(x, y + h - r); ctx.lineTo(x, y + r); ctx.closePath();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += reduced ? 0 : dt;

      // modo demo: el jugador automático acierta con ligera variación
      if (mode === "demo") {
        for (const n of notes) {
          if (!n.hit && !n.missed && clock >= n.t - 0.01) {
            n.hit = true;
            if (n.len > 0) n.holding = true;
            judge(n.lane, "PERFECT");
          }
          if (n.holding && clock >= n.t + n.len) { n.holding = false; n.done = true; judge(n.lane, "PERFECT"); }
        }
      } else {
        for (const n of notes) {
          if (!n.hit && !n.missed && clock > n.t + WIN_MISS) { n.missed = true; miss(n.lane); }
          if (n.holding && clock >= n.t + n.len) { n.holding = false; n.done = true; judge(n.lane, "PERFECT"); }
        }
        if (performance.now() - lastInput > 9000) { mode = "demo"; hudDirty = true; }
      }

      // más notas
      const lastT = notes.length ? notes[notes.length - 1].t : 0;
      if (lastT - clock < 8) { notes.push(...buildNotes(cycle++)); }
      notes = notes.filter((n) => n.t + n.len > clock - 1.2);

      // ---- dibujo ----
      ctx.clearRect(0, 0, W, H);
      const lw = laneW(), hy = hitY(), sp = speed();

      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = `rgb(${COLORS[i]} / ${0.05 + flash[i] * 0.12})`;
        ctx.fillRect(i * lw, 0, lw, H);
        ctx.fillStyle = "rgb(255 255 255 / 0.07)";
        ctx.fillRect(i * lw, 0, 1, H);
        flash[i] = Math.max(0, flash[i] - dt * 4);
      }
      ctx.fillRect(W - 1, 0, 1, H);

      // notas
      for (const n of notes) {
        if (n.done && !n.holding) continue;
        const x = n.lane * lw + 8;
        const w = lw - 16;
        const yHead = hy - (n.t - clock) * sp;
        const nh = 26;
        if (n.len > 0) {
          const yTail = hy - (n.t + n.len - clock) * sp;
          const top = yTail - nh / 2;
          const bottom = n.holding ? Math.min(yHead + nh / 2, hy + 4) : yHead + nh / 2;
          if (bottom - top > 4 && bottom > -10 && top < H) {
            ctx.globalAlpha = n.missed ? 0.25 : 1;
            ctx.fillStyle = `rgb(${COLORS[n.lane]})`;
            roundRect(x, top, w, bottom - top, 6); ctx.fill();
            ctx.fillStyle = "rgb(255 255 255 / 0.28)";
            ctx.fillRect(x + w * 0.3, top + 8, w * 0.4, Math.max(0, bottom - top - 16));
            ctx.globalAlpha = 1;
          }
        } else if (!n.hit && !n.missed) {
          if (yHead > -nh && yHead < H + nh) {
            ctx.fillStyle = `rgb(${COLORS[n.lane]})`;
            roundRect(x, yHead - nh / 2, w, nh, 6); ctx.fill();
            ctx.fillStyle = "rgb(255 255 255 / 0.35)";
            ctx.fillRect(x + 6, yHead - nh / 2 + 4, w - 12, 3);
          }
        }
      }

      // línea y receptores
      ctx.fillStyle = "rgb(240 236 228 / 0.9)";
      ctx.fillRect(0, hy - 1, W, 2);
      for (let i = 0; i < 4; i++) {
        const x = i * lw + 8;
        const down = pressRef.current[i] || flash[i] > 0.3;
        ctx.strokeStyle = `rgb(${COLORS[i]})`;
        ctx.lineWidth = 2;
        roundRect(x, hy - 22, lw - 16, 44, 6);
        if (down) { ctx.fillStyle = `rgb(${COLORS[i]} / 0.5)`; ctx.fill(); }
        ctx.stroke();
        ctx.fillStyle = "rgb(240 236 228 / 0.85)";
        ctx.font = "700 15px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(KEYS[i].toUpperCase(), i * lw + lw / 2, hy + 5);
      }

      // partículas
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= dt;
        if (b.life <= 0) { bursts.splice(i, 1); continue; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt;
        ctx.fillStyle = `rgb(${b.c} / ${Math.min(1, b.life * 2)})`;
        ctx.fillRect(b.x, b.y, 5, 5);
      }

      // textos de acierto
      for (let i = judges.length - 1; i >= 0; i--) {
        const j = judges[i];
        j.t += dt;
        if (j.t > 0.7) { judges.splice(i, 1); continue; }
        ctx.fillStyle = `rgb(${j.c} / ${1 - j.t / 0.7})`;
        ctx.font = "700 20px var(--font-display), sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(j.text, j.lane * lw + lw / 2, hy - 44 - j.t * 40);
      }

      // cuenta atrás inicial
      if (clock < 0) {
        ctx.fillStyle = "rgb(240 236 228)";
        ctx.font = "700 64px var(--font-display), sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(Math.ceil(-clock)), W / 2, H / 2 - 20);
      }

      // HUD (React) con frecuencia limitada
      if (hudDirty && now - hudAt > 120) {
        hudAt = now; hudDirty = false;
        hudRef.current = { score, combo, best, mode };
        setHud({ score, combo, best, mode });
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const laneFromPointer = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(3, Math.floor(((e.clientX - r.left) / r.width) * 4)));
  }, []);

  return (
    <div className="hud relative border-2 border-fg/90 bg-void">
      {/* cabecera del recreativo */}
      <div className="flex items-center justify-between gap-3 border-b border-line-2 bg-panel px-4 py-2.5">
        <span className="label flex items-center gap-2 text-fg">
          <span className={`inline-block h-2 w-2 ${hud.mode === "play" ? "bg-neon-cyan" : "blink bg-neon-violet"}`} />
          Santes Tiles · {hud.mode === "play" ? t("play.playing") : t("play.demo")}
        </span>
        <span className="tech text-xl leading-none">{String(hud.score).padStart(6, "0")}</span>
      </div>

      <div
        ref={wrapRef}
        className="relative h-[440px] w-full touch-none select-none sm:h-[520px]"
        onPointerDown={(e) => {
          e.preventDefault();
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          const lane = laneFromPointer(e);
          pointerLane.current.set(e.pointerId, lane);
          inputRef.current.press(lane);
        }}
        onPointerUp={(e) => {
          const lane = pointerLane.current.get(e.pointerId);
          if (lane === undefined) return;
          pointerLane.current.delete(e.pointerId);
          inputRef.current.release(lane);
        }}
        onPointerCancel={(e) => {
          const lane = pointerLane.current.get(e.pointerId);
          if (lane === undefined) return;
          pointerLane.current.delete(e.pointerId);
          inputRef.current.release(lane);
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0" aria-label={t("play.canvasAria")} />
        {hud.combo > 1 && (
          <div className="pointer-events-none absolute right-4 top-4 text-right">
            <p className="display text-5xl leading-none text-neon-amber">×{hud.combo}</p>
            <p className="label text-dim">{t("lb.combo")}</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-2 bg-panel px-4 py-3">
        <p className="label text-dim">
          {hud.mode === "demo" ? (
            <>{t("play.press")} <kbd className="border border-line-2 px-1.5 text-fg">D</kbd> <kbd className="border border-line-2 px-1.5 text-fg">F</kbd> <kbd className="border border-line-2 px-1.5 text-fg">J</kbd> <kbd className="border border-line-2 px-1.5 text-fg">K</kbd> {t("play.orTouch")}</>
          ) : (
            <>{t("play.bestCombo")} <span className="text-fg">×{hud.best}</span> · {t("play.holdNotes")}</>
          )}
        </p>
        <Link href="/games/santes-tiles" className="link-arrow !text-base">{t("home.try.fullGame")} <span aria-hidden>▸</span></Link>
      </div>
    </div>
  );
}