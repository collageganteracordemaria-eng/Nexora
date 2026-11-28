"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

/**
 * Gegants Bros · plataformas clásico con los gegants de Mataró.
 * Mecánicas de siempre: correr, saltar (más alto si mantienes), pisar enemigos, golpear blocs «?»,
 * xemeneies de Mataró en lugar de tuberías y la basílica de Santa Maria como meta. 3 nivells.
 * Tu personaje usa el cap i el cos que hayas montado en el editor del perfil.
 */
const T = 40, COLS_VIEW = 24, ROWS = 13, W = COLS_VIEW * T, H = ROWS * T;
const GROUND = 11;
const E = 0, G = 1, B = 2, Q = 3, U = 4, P = 5; // buit, terra, maó, bloc ?, bloc usat, xemeneia
const LEVELS = 3;

type Enemy = { x: number; y: number; vx: number; kind: 0 | 1; dead: number; w: number; h: number };
type Coin = { x: number; y: number; got: boolean };
type Level = { cols: number; tiles: Uint8Array; enemies: Enemy[]; coins: Coin[]; flagX: number };

const FIG: Record<string, { robe: string; head: string; top: string }> = {
  gegant: { robe: "#b3202a", head: "#e6b08a", top: "#f2c230" },
  geganta: { robe: "#2a5db0", head: "#f0c3a0", top: "#d9dde6" },
  drac: { robe: "#2f8f4e", head: "#3fae5f", top: "#efe6c8" },
  momerota: { robe: "#e0a020", head: "#f3d9c0", top: "#d6342c" },
  aliga: { robe: "#7a5230", head: "#8a6038", top: "#f4eee0" },
};

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function buildLevel(n: number): Level {
  const r = rng(1234 + n * 977);
  const cols = 150 + n * 40;
  const tiles = new Uint8Array(cols * ROWS);
  const set = (c: number, row: number, v: number) => { if (c >= 0 && c < cols && row >= 0 && row < ROWS) tiles[row * cols + c] = v; };
  for (let c = 0; c < cols; c++) { set(c, GROUND, G); set(c, GROUND + 1, G); }
  const enemies: Enemy[] = [], coins: Coin[] = [];
  const addEnemy = (c: number, kind: 0 | 1) => enemies.push({ x: c * T, y: (GROUND - 1) * T + 6, vx: kind ? -1.7 : -1.1, kind, dead: 0, w: 32, h: 34 });
  let c = 12;
  while (c < cols - 14) {
    const roll = r();
    if (roll < 0.22 + n * 0.04) { // forat
      const w = 2 + Math.floor(r() * (2 + n * 0.5)); // 2..3(+)
      for (let i = 0; i < w; i++) { set(c + i, GROUND, E); set(c + i, GROUND + 1, E); }
      for (let i = 0; i < w; i++) coins.push({ x: (c + i) * T + 12, y: (GROUND - 3) * T + (i === 1 ? -14 : 0), got: false });
      c += w + 4;
    } else if (roll < 0.45) { // xemeneia
      const h = 2 + Math.floor(r() * 2);
      for (let k = 0; k < h; k++) { set(c, GROUND - 1 - k, P); set(c + 1, GROUND - 1 - k, P); }
      c += 8;
    } else if (roll < 0.75) { // plataforma de blocs
      const len = 3 + Math.floor(r() * 4), row = GROUND - 4;
      for (let i = 0; i < len; i++) { set(c + i, row, i % 2 === 1 && r() < 0.7 ? Q : B); if (r() < 0.5) coins.push({ x: (c + i) * T + 12, y: (row - 1) * T + 4, got: false }); }
      if (r() < 0.6) addEnemy(c + len + 1, r() < 0.3 + n * 0.2 ? 1 : 0);
      c += len + 6;
    } else if (roll < 0.9) { // escala
      const h = 3 + Math.floor(r() * 2);
      for (let k = 0; k < h; k++) for (let j = 0; j <= k; j++) set(c + k, GROUND - 1 - j, B);
      c += h + 6;
    } else { // enemics en fila
      const count = 1 + Math.floor(r() * (2 + n));
      for (let i = 0; i < count; i++) addEnemy(c + i * 3, r() < 0.3 + n * 0.2 ? 1 : 0);
      c += count * 3 + 5;
    }
  }
  // zona final plana
  for (let i = cols - 14; i < cols; i++) for (let row = 0; row < GROUND; row++) set(i, row, E);
  return { cols, tiles, enemies, coins, flagX: (cols - 8) * T };
}

type Game = {
  lvl: Level; n: number; x: number; y: number; vx: number; vy: number; w: number; h: number; face: 1 | -1;
  ground: boolean; coyote: number; buffer: number; invul: number; cam: number; score: number; coinsN: number; kills: number;
  lives: number; t: number; bumps: { x: number; y: number; t: number }[]; pops: { x: number; y: number; t: number; txt: string }[]; start: number;
};

export default function GegantsBros() {
  const { token } = useAuth();
  const canvas = useRef<HTMLCanvasElement>(null);
  const keys = useRef<Record<string, boolean>>({});
  const game = useRef<Game | null>(null);
  const fig = useRef({ head: "gegant", body: "gegant" });
  const [screen, setScreen] = useState<"menu" | "play" | "over" | "win" | "clear">("menu");
  const [final, setFinal] = useState({ score: 0, coins: 0, kills: 0 });
  const [muted, setMuted] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const mutedRef = useRef(false);
  mutedRef.current = muted;

  const beep = useCallback((f: number, d = 0.08, type: OscillatorType = "square") => {
    if (mutedRef.current) return;
    try {
      audio.current ??= new AudioContext();
      const ctx = audio.current, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f; g.gain.value = 0.05;
      o.connect(g); g.connect(ctx.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d); o.stop(ctx.currentTime + d);
    } catch { /* sense àudio */ }
  }, []);

  // Cap i cos que has muntat al perfil
  useEffect(() => {
    if (!token) return;
    api.get<{ equipped: Record<string, string> }>("/economy/avatar", { token }).then((a) => {
      const f = (sku?: string) => (sku && /^fig-(head|body)-(\w+)$/.exec(sku)?.[2]) || "gegant";
      fig.current = { head: f(a.equipped.head), body: f(a.equipped.body) };
    }).catch(() => undefined);
  }, [token]);

  const newLevel = useCallback((n: number, keep?: Game) => {
    game.current = {
      lvl: buildLevel(n), n, x: 3 * T, y: (GROUND - 2) * T, vx: 0, vy: 0, w: 30, h: 52, face: 1, ground: false, coyote: 0, buffer: 0, invul: 90, cam: 0,
      score: keep?.score ?? 0, coinsN: keep?.coinsN ?? 0, kills: keep?.kills ?? 0, lives: keep?.lives ?? 3, t: 0, bumps: [], pops: [], start: keep?.start ?? performance.now(),
    };
  }, []);

  const finish = useCallback((won: boolean) => {
    const g = game.current!;
    const score = g.score + (won ? g.lives * 200 : 0);
    setFinal({ score, coins: g.coinsN, kills: g.kills });
    setScreen(won ? "win" : "over");
    if (token) void api.post("/games/sessions", { gameSlug: "gegants-bros", score, durationMs: Math.round(performance.now() - g.start), metadata: { coins: g.coinsN, kills: g.kills, level: g.n + 1, won } }, { token }).catch(() => undefined);
  }, [token]);

  const startGame = () => { newLevel(0); setScreen("play"); beep(520); };

  // Teclat
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      keys.current[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  useEffect(() => {
    if (screen !== "play") return;
    const cv = canvas.current!, ctx = cv.getContext("2d")!;
    let raf = 0, last = performance.now(), acc = 0, dead = false;
    const K = keys.current;
    const left = () => K["arrowleft"] || K["a"] || K["touch-left"];
    const right = () => K["arrowright"] || K["d"] || K["touch-right"];
    const jump = () => K["arrowup"] || K["w"] || K[" "] || K["z"] || K["touch-jump"];
    const run = () => K["shift"] || K["x"] || K["touch-run"];
    let jumpHeld = false;

    const tile = (c: number, r: number) => {
      const l = game.current!.lvl;
      if (c < 0 || c >= l.cols) return G;
      if (r < 0) return E;
      if (r >= ROWS) return E;
      return l.tiles[r * l.cols + c];
    };
    const solid = (v: number) => v === G || v === B || v === Q || v === U || v === P;

    const hurt = (g: Game) => {
      if (g.invul > 0) return;
      g.lives -= 1; beep(110, 0.35, "sawtooth");
      if (g.lives <= 0) { dead = true; finish(false); return; }
      g.x = Math.max(3 * T, g.cam + 3 * T); g.y = 0; g.vx = 0; g.vy = 0; g.invul = 120;
    };

    const step = () => {
      const g = game.current!;
      g.t++; if (g.invul > 0) g.invul--;
      const accel = run() ? 0.55 : 0.42, max = run() ? 6.2 : 4.2;
      if (left()) { g.vx -= accel; g.face = -1; } else if (right()) { g.vx += accel; g.face = 1; } else g.vx *= 0.8;
      g.vx = Math.max(-max, Math.min(max, g.vx)); if (Math.abs(g.vx) < 0.05) g.vx = 0;
      // salt amb «coyote time» i buffer
      if (jump() && !jumpHeld) g.buffer = 8;
      jumpHeld = !!jump();
      g.buffer = Math.max(0, g.buffer - 1); g.coyote = g.ground ? 7 : Math.max(0, g.coyote - 1);
      if (g.buffer > 0 && g.coyote > 0) { g.vy = -12; g.ground = false; g.coyote = 0; g.buffer = 0; beep(660, 0.1); }
      g.vy += jumpHeld && g.vy < 0 ? 0.4 : 0.85;
      g.vy = Math.min(g.vy, 15);

      // moviment X
      g.x += g.vx;
      if (g.x < 0) { g.x = 0; g.vx = 0; }
      const rowsY = [Math.floor(g.y / T), Math.floor((g.y + g.h - 1) / T)];
      for (const rr of rowsY) {
        const cL = Math.floor(g.x / T), cR = Math.floor((g.x + g.w) / T);
        if (solid(tile(cR, rr)) && g.vx > 0) { g.x = cR * T - g.w - 0.01; g.vx = 0; }
        if (solid(tile(cL, rr)) && g.vx < 0) { g.x = (cL + 1) * T + 0.01; g.vx = 0; }
      }
      // moviment Y
      g.y += g.vy; g.ground = false;
      const cs = [Math.floor((g.x + 2) / T), Math.floor((g.x + g.w - 2) / T)];
      if (g.vy >= 0) {
        const row = Math.floor((g.y + g.h) / T);
        if (cs.some((c) => solid(tile(c, row)))) { g.y = row * T - g.h; g.vy = 0; g.ground = true; }
      } else {
        const row = Math.floor(g.y / T);
        for (const c of cs) {
          const v = tile(c, row);
          if (solid(v)) {
            g.y = (row + 1) * T; g.vy = 1;
            if (v === Q) { g.lvl.tiles[row * g.lvl.cols + c] = U; g.coinsN++; g.score += 50; g.bumps.push({ x: c * T, y: row * T, t: 10 }); g.pops.push({ x: c * T + 8, y: row * T - 8, t: 40, txt: "+50" }); beep(988, 0.12); }
            else if (v === B) { g.bumps.push({ x: c * T, y: row * T, t: 8 }); beep(200, 0.05); }
            break;
          }
        }
      }
      if (g.y > H + 80) { g.lives -= 1; beep(110, 0.4, "sawtooth"); if (g.lives <= 0) { dead = true; finish(false); return; } g.x = Math.max(3 * T, g.cam + 3 * T); g.y = 0; g.vy = 0; g.vx = 0; g.invul = 120; }

      // caramels
      for (const co of g.lvl.coins) if (!co.got && Math.abs(co.x + 8 - (g.x + g.w / 2)) < 26 && Math.abs(co.y + 8 - (g.y + g.h / 2)) < 34) { co.got = true; g.coinsN++; g.score += 50; beep(1320, 0.06, "triangle"); }
      // enemics
      for (const en of g.lvl.enemies) {
        if (en.dead) { en.dead--; continue; }
        if (Math.abs(en.x - g.x) > W) continue;
        en.x += en.vx;
        const cx = Math.floor((en.vx < 0 ? en.x : en.x + en.w) / T), cy = Math.floor((en.y + en.h / 2) / T);
        if (solid(tile(cx, cy))) en.vx *= -1;
        const below = tile(Math.floor((en.x + en.w / 2) / T), Math.floor((en.y + en.h + 2) / T));
        if (!solid(below)) { en.y += 5; if (en.y > H + 100) en.dead = 1; }
        const overlap = g.x < en.x + en.w && g.x + g.w > en.x && g.y < en.y + en.h && g.y + g.h > en.y;
        if (overlap) {
          if (g.vy > 1 && g.y + g.h - en.y < 26) { en.dead = 30; g.vy = jumpHeld ? -11 : -7; g.kills++; g.score += 100; g.pops.push({ x: en.x, y: en.y - 10, t: 40, txt: "+100" }); beep(300, 0.1); }
          else hurt(g);
        }
      }
      g.bumps = g.bumps.filter((b) => --b.t > 0); g.pops = g.pops.filter((p) => --p.t > 0);
      g.cam = Math.max(0, Math.min(g.lvl.cols * T - W, g.x - W * 0.4));
      // meta
      if (g.x + g.w > g.lvl.flagX + 10) {
        g.score += 1000; beep(880, 0.4, "triangle");
        if (g.n + 1 >= LEVELS) { dead = true; finish(true); return; }
        const keep = g; setScreen("clear");
        window.setTimeout(() => { newLevel(keep.n + 1, keep); setScreen("play"); }, 1600);
        dead = true;
      }
    };

    const drawGiant = (g: Game) => {
      if (g.invul > 0 && Math.floor(g.t / 4) % 2) return;
      const hc = FIG[fig.current.head] ?? FIG.gegant, bc = FIG[fig.current.body] ?? FIG.gegant;
      const x = g.x - g.cam, y = g.y, cx = x + g.w / 2, step = g.ground ? Math.sin(g.t * 0.45) * Math.min(1, Math.abs(g.vx) / 3) * 3 : 0;
      ctx.fillStyle = "#2a1a14"; ctx.fillRect(cx - 12 + step, y + g.h - 6, 10, 6); ctx.fillRect(cx + 2 - step, y + g.h - 6, 10, 6);
      ctx.fillStyle = bc.robe; ctx.beginPath(); ctx.moveTo(cx - 10, y + 22); ctx.lineTo(cx + 10, y + 22); ctx.lineTo(cx + 19, y + g.h - 4); ctx.lineTo(cx - 19, y + g.h - 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = bc.top; ctx.fillRect(cx - 10, y + 22, 20, 5); ctx.fillRect(cx - 2, y + 22, 4, g.h - 28);
      ctx.fillStyle = hc.head; ctx.beginPath(); ctx.arc(cx, y + 14, 15, 0, 7); ctx.fill();
      ctx.fillStyle = hc.top; ctx.fillRect(cx - 14, y - 4, 28, 7); ctx.fillRect(cx - 14, y - 9, 6, 6); ctx.fillRect(cx - 3, y - 11, 6, 8); ctx.fillRect(cx + 8, y - 9, 6, 6);
      ctx.fillStyle = "#111"; ctx.fillRect(cx + (g.face > 0 ? 3 : -7), y + 10, 4, 5);
    };

    const draw = () => {
      const g = game.current!;
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#5fa8e8"); sky.addColorStop(1, "#bfe3f7");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // núvols i muntanyes (paral·laxi)
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 9; i++) { const cx = ((i * 330 - g.cam * 0.25) % (W + 330) + W + 330) % (W + 330) - 80, cy = 50 + (i % 3) * 50; ctx.beginPath(); ctx.ellipse(cx, cy, 46, 17, 0, 0, 7); ctx.ellipse(cx + 28, cy + 6, 34, 14, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#6f9bb3";
      for (let i = -1; i < 6; i++) { const bx = i * 340 - (g.cam * 0.45) % 340; ctx.beginPath(); ctx.moveTo(bx, GROUND * T); ctx.lineTo(bx + 170, GROUND * T - 150); ctx.lineTo(bx + 340, GROUND * T); ctx.fill(); }
      const c0 = Math.floor(g.cam / T), c1 = c0 + COLS_VIEW + 1;
      for (let c = c0; c <= c1; c++) for (let r = 0; r < ROWS; r++) {
        const v = tile(c, r); if (!v) continue;
        const bump = g.bumps.find((b) => b.x === c * T && b.y === r * T);
        const x = c * T - g.cam, y = r * T - (bump ? Math.sin((bump.t / 10) * Math.PI) * 8 : 0);
        if (v === G) { ctx.fillStyle = "#8a5a32"; ctx.fillRect(x, y, T, T); if (tile(c, r - 1) === E) { ctx.fillStyle = "#4fa84a"; ctx.fillRect(x, y, T, 9); ctx.fillStyle = "#3d8a3a"; ctx.fillRect(x, y + 9, T, 3); } ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(x + 8, y + 22, 6, 6); ctx.fillRect(x + 26, y + 30, 6, 5); }
        else if (v === B) { ctx.fillStyle = "#c2603a"; ctx.fillRect(x, y, T, T); ctx.strokeStyle = "#6e2f18"; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, T - 2, T - 2); ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x + T, y + 20); ctx.moveTo(x + 20, y); ctx.lineTo(x + 20, y + 20); ctx.moveTo(x + 10, y + 20); ctx.lineTo(x + 10, y + T); ctx.moveTo(x + 30, y + 20); ctx.lineTo(x + 30, y + T); ctx.stroke(); }
        else if (v === Q) { ctx.fillStyle = "#f2b92a"; ctx.fillRect(x, y, T, T); ctx.strokeStyle = "#7a5a08"; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3); ctx.fillStyle = "#7a3b00"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center"; ctx.fillText("?", x + T / 2, y + 29); }
        else if (v === U) { ctx.fillStyle = "#8a7a62"; ctx.fillRect(x, y, T, T); ctx.strokeStyle = "#4a3f30"; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, T - 2, T - 2); }
        else if (v === P) { const top = tile(c, r - 1) !== P; const left = tile(c - 1, r) !== P; ctx.fillStyle = "#a8432a"; ctx.fillRect(x, y, T, T); ctx.fillStyle = "#7a2d1a"; ctx.fillRect(left ? x : x + T - 6, y, 6, T); if (top) { ctx.fillStyle = "#c2603a"; ctx.fillRect(x - (left ? 4 : 0), y, T + (left ? 4 : 4), 12); ctx.fillStyle = "#3a1a10"; ctx.fillRect(x + 4, y + 2, T - 8, 5); } ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.strokeRect(x, y + 12, T, T - 12); }
      }
      // basílica (meta)
      const fx = g.lvl.flagX - g.cam;
      ctx.fillStyle = "#d9c9a0"; ctx.fillRect(fx + 60, GROUND * T - 200, 150, 200); ctx.fillStyle = "#b8a578"; ctx.fillRect(fx + 60, GROUND * T - 200, 20, 200);
      ctx.fillStyle = "#c2603a"; ctx.beginPath(); ctx.moveTo(fx + 50, GROUND * T - 200); ctx.lineTo(fx + 135, GROUND * T - 270); ctx.lineTo(fx + 220, GROUND * T - 200); ctx.fill();
      ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(fx + 135, GROUND * T, 32, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#3a2a1a"; ctx.fillRect(fx + 100, GROUND * T - 150, 12, 44); ctx.fillRect(fx + 158, GROUND * T - 150, 12, 44);
      ctx.fillStyle = "#dcdcdc"; ctx.fillRect(fx, GROUND * T - 220, 6, 220); ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.moveTo(fx + 6, GROUND * T - 218); ctx.lineTo(fx + 48, GROUND * T - 196); ctx.lineTo(fx + 6, GROUND * T - 174); ctx.fill();
      // caramels
      for (const co of g.lvl.coins) if (!co.got) { const x = co.x - g.cam; if (x < -20 || x > W + 20) continue; ctx.fillStyle = "#f2b92a"; ctx.beginPath(); ctx.ellipse(x + 8, co.y + 8 + Math.sin(g.t * 0.1 + co.x) * 2, 7 + Math.sin(g.t * 0.15 + co.x) * 2, 8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#7a5a08"; ctx.lineWidth = 2; ctx.stroke(); }
      // enemics (capgrossos i diables)
      for (const en of g.lvl.enemies) {
        const x = en.x - g.cam; if (x < -50 || x > W + 50) continue;
        const sq = en.dead > 0, h = sq ? 12 : en.h, y = en.y + (en.h - h);
        ctx.fillStyle = en.kind ? "#c01f2a" : "#8a5a32"; ctx.beginPath(); ctx.ellipse(x + en.w / 2, y + h / 2, en.w / 2 + 3, h / 2 + (sq ? 0 : 2), 0, 0, 7); ctx.fill();
        if (!sq) { ctx.fillStyle = "#fff"; ctx.fillRect(x + 7, y + 8, 7, 8); ctx.fillRect(x + 19, y + 8, 7, 8); ctx.fillStyle = "#111"; ctx.fillRect(x + 10, y + 11, 3, 5); ctx.fillRect(x + 19, y + 11, 3, 5); if (en.kind) { ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + 8, y - 8); ctx.lineTo(x + 12, y + 2); ctx.moveTo(x + 21, y + 2); ctx.lineTo(x + 25, y - 8); ctx.lineTo(x + 29, y + 2); ctx.fill(); } ctx.fillStyle = "#2a1a14"; ctx.fillRect(x + 6 + Math.sin(g.t * 0.3) * 3, y + h - 3, 9, 5); ctx.fillRect(x + 18 - Math.sin(g.t * 0.3) * 3, y + h - 3, 9, 5); }
      }
      drawGiant(g);
      ctx.textAlign = "center"; ctx.font = "bold 18px sans-serif";
      for (const p of g.pops) { ctx.fillStyle = `rgba(255,255,255,${p.t / 40})`; ctx.fillText(p.txt, p.x - g.cam + 14, p.y - (40 - p.t) * 0.8); }
      // HUD
      ctx.fillStyle = "rgba(10,10,20,.6)"; ctx.fillRect(0, 0, W, 34); ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`PUNTS ${String(g.score).padStart(6, "0")}`, 14, 23); ctx.fillText(`🍬 ${g.coinsN}`, 220, 23); ctx.fillText(`NIVELL ${g.n + 1}/${LEVELS}`, 330, 23);
      ctx.textAlign = "right"; ctx.fillText("♥".repeat(Math.max(0, g.lives)), W - 14, 24);
    };

    const loop = (now: number) => {
      if (dead) return;
      acc += Math.min(100, now - last); last = now;
      while (acc >= 1000 / 60 && !dead) { step(); acc -= 1000 / 60; }
      if (game.current) draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }, [screen, finish, newLevel, beep]);

  const touch = (k: string, v: boolean) => (e: React.PointerEvent) => { e.preventDefault(); keys.current[k] = v; };
  const Btn = ({ k, label, cls = "" }: { k: string; label: string; cls?: string }) => (
    <button type="button" aria-label={label} onPointerDown={touch(k, true)} onPointerUp={touch(k, false)} onPointerLeave={touch(k, false)} onPointerCancel={touch(k, false)}
      className={`select-none touch-none rounded-xl border-2 border-white/30 bg-black/45 text-2xl font-black text-white backdrop-blur active:bg-white/30 ${cls}`}>{label}</button>
  );

  return (
    <div className="relative mx-auto w-full max-w-[1100px] select-none">
      <canvas ref={canvas} width={W} height={H} className="block w-full rounded-lg border border-line bg-[#5fa8e8]" style={{ aspectRatio: `${W}/${H}`, imageRendering: "auto" }} />
      <button type="button" onClick={() => setMuted((m) => !m)} className="absolute right-3 top-11 rounded-md bg-black/50 px-2 py-1 text-xs font-bold text-white">{muted ? "🔇" : "🔊"}</button>

      {screen === "play" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-end justify-between px-3 sm:hidden">
          <div className="pointer-events-auto flex gap-2"><Btn k="touch-left" label="◀" cls="h-16 w-16" /><Btn k="touch-right" label="▶" cls="h-16 w-16" /></div>
          <div className="pointer-events-auto flex gap-2"><Btn k="touch-run" label="⚡" cls="h-14 w-14" /><Btn k="touch-jump" label="⤒" cls="h-20 w-20" /></div>
        </div>
      )}

      {screen !== "play" && (
        <div className="absolute inset-0 grid place-items-center rounded-lg bg-void/80 p-6 text-center backdrop-blur-sm">
          {screen === "menu" && (
            <div>
              <h2 className="display text-[clamp(2.6rem,7vw,5rem)] leading-none">Gegants Bros</h2>
              <p className="mx-auto mt-3 max-w-md text-dim">Travessa Mataró fins a la basílica. Salta sobre els capgrossos i els diables, picant els blocs «?» i recollint caramels.</p>
              <p className="mt-3 text-sm text-dim"><b className="text-fg">← →</b> moure · <b className="text-fg">Espai / ↑</b> saltar (mantén per saltar més alt) · <b className="text-fg">Shift</b> córrer</p>
              <button type="button" onClick={startGame} className="btn btn-primary mt-6 text-xl">▶ Començar</button>
              {!token && <p className="mt-4 text-xs text-dim">Entra amb el teu compte per guardar la puntuació i mostrar el teu gegant.</p>}
            </div>
          )}
          {screen === "clear" && <h2 className="display text-6xl">Nivell superat! +1000</h2>}
          {(screen === "over" || screen === "win") && (
            <div>
              <h2 className="display text-[clamp(2.4rem,6vw,4.4rem)]">{screen === "win" ? "Has arribat a la basílica!" : "Fi de la partida"}</h2>
              <p className="tech mt-4 text-3xl text-neon-amber">{final.score.toLocaleString("es-ES")} punts</p>
              <p className="mt-1 text-dim">🍬 {final.coins} caramels · {final.kills} enemics</p>
              <button type="button" onClick={startGame} className="btn btn-primary mt-6">Tornar a jugar</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
