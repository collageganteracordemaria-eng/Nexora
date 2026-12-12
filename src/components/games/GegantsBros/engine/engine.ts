import { B, BOSS_INTRO, BOSS_LABEL, E, G, GR, H, ROWS, T, TH, U, W, freshLevel, isSolid, type BoxContent, type EnemySpawn, type LevelDef, type PickupType, type Power, GRALLA_COLORS } from "../data/levels";
import type { Assets } from "./assets";
import type { GameAudio } from "./audio";
import { normKey, type Action, type KeyMap, type Settings } from "../storage/storage";
import { drawScene } from "./render";
import { BOSS_SONGS, FALLBACK_SONG, powerSong } from "../data/songs";

export interface LevelResult {
  levelIndex: number; score: number; notes: number; totalNotes: number; kills: number; time: number; par: number;
  grallas: string[]; stars: number; deaths: number; hearts: number; bonus: number;
}
export type EngineEvent =
  | { type: "complete"; result: LevelResult }
  | { type: "gameover"; score: number; levelIndex: number; notes: number; kills: number; time: number }
  | { type: "pause"; paused: boolean }
  | { type: "ready" };

export interface Body { x: number; y: number; w: number; h: number; vx: number; vy: number; onGround: boolean }
export type { Power };
export interface Player extends Body {
  face: 1 | -1; hp: number; fire: boolean; wings: number; drum: boolean; invuln: number; coyote: number; buffer: number; airJumps: number;
  jumping: boolean; pounding: boolean; shoot: number; fireCd: number; anim: number; dead: number; squash: number; idleT: number; dropT: number; stompChain: number;
  win: number; flap: number; star: number; turbo: number; shield: number; giant: number; special: number; specialT: number; specialCd: number;
}
export interface Enemy extends Body {
  air?: boolean; slams?: number; wait?: number;
  kind: "dev" | "mage" | "dragon" | "dragalio" | "bull" | "bull2" | "momerota" | "momeroteta" | "aliga" | "diablesa" | "boss"; bossVariant: "dragon" | "momerota" | "momeroteta" | "aliga"; hp: number; maxHp: number; dir: 1 | -1; state: "alive" | "squash" | "dying"; t: number; edge: boolean;
  homeX: number; homeY: number; range: number; timer: number; phase: number; flash: number; hitCd: number; fireT: number; mode: number; aux: number; scale: number; seed: number;
}
export interface Item extends Body { type: PickupType; rise: number; baseY: number; t: number }
export interface Shot { x: number; y: number; vx: number; vy: number; life: number; r: number; hostile: boolean; kind: "ball" | "flame" | "spark" | "wave" }
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; kind: "dot" | "note" | "star" | "smoke" | "ring" | "ember"; g: number; rot?: number }
export interface Popup { x: number; y: number; t: number; text: string; color: string; big?: boolean }

const ALL_ACTIONS: Action[] = ["left", "right", "jump", "run", "fire", "down", "pause", "slot1", "slot2", "slot3", "special"];
const DT = 1000 / 60;
const PW = 34, PH = 92;

export class GameEngine {
  characterId: string;
  level!: LevelDef; levelIndex: number;
  p!: Player; enemies: Enemy[] = []; items: Item[] = []; shots: Shot[] = []; parts: Particle[] = []; pops: Popup[] = [];
  notes: { x: number; y: number; got: boolean; ph: number }[] = []; pickups: { type: PickupType; x: number; y: number; got: boolean; ph: number }[] = [];
  coinFx: { x: number; y: number; t: number }[] = [];
  bumps: Map<number, number> = new Map();
  groundSpans: [number, number][] = []; runs: { c: number; r: number; len: number; thin: boolean }[] = []; boxCells: number[] = [];
  checkpoints: { x: number; on: boolean }[] = []; spawn = { x: 0, y: 0 };
  cam = 0; shake = 0; t = 0; frame = 0; score = 0; kills = 0; deaths = 0; lives = 3; noteCount = 0; totalNotes = 0;
  grallas: Record<string, boolean> = {}; hint = ""; hintT = 0; banner = 0; goalOpen = true; goalHit = 0; flash = 0;
  boss: Enemy | null = null; arenaLocked = false; arenaL = 0; arenaR = 0; bossIntro = 0; rings: { x: number; y: number; t: number; r: number }[] = [];
  pillars: { x: number; phase: "warning" | "active"; t: number; max: number; kind?: "rocket" }[] = [];
  bolts: { x: number; t: number; hostile: boolean }[] = [];
  twisters: { x: number; vx: number; t: number; hostile: boolean }[] = [];
  inv: (Power | null)[] = [null, null, null]; invMsg = 0; song: string | null = null; order: Power[] = [];
  lastSafe = { x: 0, y: 0 }; safeT = 0; paused = false; ready = false;
  down: Record<string, boolean> = {}; touch: Partial<Record<Action, boolean>> = {}; prev: Partial<Record<Action, boolean>> = {};
  private raf = 0; private last = 0; private acc = 0; private running = false; private ended = false;
  ctx: CanvasRenderingContext2D; scale = 1; ox = 0; oy = 0; hudOn = true;

  constructor(public canvas: HTMLCanvasElement, public assets: Assets, public keys: KeyMap, public audio: GameAudio, public settings: Settings,
    levelIndex: number, public onEvent: (e: EngineEvent) => void, carry?: { lives?: number }, characterId = "robafaves") {
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.characterId = characterId;
    this.levelIndex = levelIndex;
    if (carry?.lives != null) this.lives = carry.lives;
    this.loadLevel();
  }

  // ---------------------------------------------------------------- setup
  loadLevel() {
    const L = (this.level = freshLevel(this.levelIndex));
    this.enemies = []; this.items = []; this.shots = []; this.parts = []; this.pops = []; this.bumps.clear(); this.rings = []; this.pillars = []; this.bolts = []; this.twisters = [];
    this.notes = L.notes.map((n, i) => ({ ...n, got: false, ph: i * 0.7 }));
    this.pickups = L.pickups.map((p, i) => ({ ...p, got: false, ph: i }));
    this.totalNotes = this.notes.length + Object.values(L.boxes).filter((c) => c === "money").length;
    this.inv = [null, null, null]; this.order = []; this.noteCount = 0; this.score = 0; this.kills = 0; this.deaths = 0; this.t = 0; this.grallas = {};
    this.checkpoints = L.checkpoints.map((x) => ({ x, on: false }));
    this.goalOpen = !L.arenaX; this.arenaLocked = false; this.boss = null; this.banner = 200; this.goalHit = 0;
    // geometría estática
    this.groundSpans = []; this.runs = []; this.boxCells = [];
    let start = -1;
    for (let c = 0; c <= L.cols; c++) {
      const g = c < L.cols && L.tiles[GR * L.cols + c] === G;
      if (g && start < 0) start = c; else if (!g && start >= 0) { this.groundSpans.push([start, c]); start = -1; }
    }
    for (let r = 0; r < GR; r++) {
      let run = 0, thin = false;
      for (let c = 0; c <= L.cols; c++) {
        const v = c < L.cols ? L.tiles[r * L.cols + c] : 0;
        const kind = v === B ? 1 : v === TH ? 2 : 0;
        if (kind && run && (kind === 2) === thin) { run++; continue; }
        if (run) this.runs.push({ c: c - run, r, len: run, thin });
        run = kind ? 1 : 0; thin = kind === 2;
      }
    }
    for (let i = 0; i < L.tiles.length; i++) if (L.tiles[i] === 3) this.boxCells.push(i);
    for (const s of L.enemies) this.addEnemy(s);
    this.boss = this.enemies.find((e) => e.kind === "boss") ?? null;
    this.arenaL = L.arenaX ?? 0; this.arenaR = (L.arenaX ?? 0) + 40 * T;
    this.spawn = { x: L.startX, y: GR * T - PH };
    this.p = this.newPlayer(this.spawn.x, this.spawn.y);
    this.p.invuln = 60; this.lastSafe = { ...this.spawn };
    this.cam = 0;
    this.hint = this.levelIndex === 0 ? "move" : ""; this.hintT = this.levelIndex === 0 ? 420 : 0;
  }
  private newPlayer(x: number, y: number): Player {
    return { x, y, w: PW, h: PH, vx: 0, vy: 0, onGround: false, face: 1, hp: 3, fire: false, wings: 0, drum: false, invuln: 0, coyote: 0, buffer: 0, airJumps: 0,
      jumping: false, pounding: false, shoot: 0, fireCd: 0, anim: 0, dead: 0, squash: 0, idleT: 0, dropT: 0, stompChain: 0, win: 0, flap: 0, star: 0, turbo: 0, shield: 0, giant: 0, special: 0, specialT: 0, specialCd: 0 };
  }
  addEnemy(s: EnemySpawn) {
    const d = this.level.difficulty;
    const base = { vx: 0, vy: 0, onGround: false, dir: -1 as 1 | -1, state: "alive" as const, t: 0, edge: !!s.edge, homeX: s.x, homeY: s.y, range: s.range ?? 0, timer: 60 + Math.floor(Math.random() * 90), phase: Math.random() * 6.28,
      flash: 0, hitCd: 0, fireT: 0, mode: 0, aux: 0, scale: 1, seed: Math.random(), bossVariant: s.bossVariant ?? "dragon" };
    if (s.kind === "aliga") {
      this.enemies.push({ ...base, kind: "aliga", x: s.x - 40, y: s.y, w: 80, h: 56, hp: 2, maxHp: 2 });
    } else if (s.kind === "dev" || s.kind === "mage" || s.kind === "diablesa") {
      this.enemies.push({ ...base, kind: s.kind, x: s.x - 20, y: s.y - 84, w: 40, h: 84, hp: 1, maxHp: 1, vx: s.kind === "dev" ? -(1.0 + d * 0.15) : 0 });
    } else if (s.kind === "dragon" || s.kind === "dragalio") {
      this.enemies.push({ ...base, kind: s.kind, x: s.x - 75, y: s.y - 35, w: 150, h: 70, hp: s.kind === "dragalio" ? 4 : 2, maxHp: s.kind === "dragalio" ? 4 : 2, scale: 1 });
    } else if (s.kind === "bull" || s.kind === "bull2") {
      this.enemies.push({ ...base, kind: s.kind, x: s.x - 48, y: s.y - 42, w: 96, h: 42, hp: 4, maxHp: 4, scale: 0.72, vx: -1.6 });
    } else if (s.kind === "momerota" || s.kind === "momeroteta") {
      const big = s.kind === "momeroteta";
      this.enemies.push({ ...base, kind: s.kind, x: s.x - 70, y: s.y - 100, w: 140, h: 100, hp: big ? 4 : 3, maxHp: big ? 4 : 3, scale: 1, vx: -1.3 });
    } else {
      const bossHp = base.bossVariant === "momeroteta" ? 24 : base.bossVariant === "momerota" ? 20 : base.bossVariant === "aliga" ? 30 : 16;
      const ground = base.bossVariant === "momerota" || base.bossVariant === "momeroteta"; // la Momerota y la Momeroteta van por el suelo
      this.enemies.push({ ...base, kind: "boss", x: s.x - (ground ? 150 : 165), y: s.y - (ground ? 190 : 75), w: ground ? 300 : 330, h: ground ? 190 : 150, hp: bossHp, maxHp: bossHp, scale: 2.2, mode: -1 });
    }
  }

  // ---------------------------------------------------------------- bucle
  start() {
    if (this.running) return; this.running = true; this.last = performance.now(); this.acc = 0;
    this.audio.startMusic(this.level.theme);
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(100, now - this.last); this.last = now;
      if (!this.paused && !this.ended) { this.acc += dt; while (this.acc >= DT) { this.update(); this.acc -= DT; } } else this.acc = 0;
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.audio.stopMusic(); }
  setPaused(v: boolean) { if (this.paused === v || this.ended) return; this.paused = v; if (!v) { for (const a of ALL_ACTIONS) this.prev[a] = this.isDown(a); } if (v) this.audio.pauseMusic(); else this.audio.resumeMusic(); this.onEvent({ type: "pause", paused: v }); }
  resize(cssW: number, cssH: number, dpr: number) {
    const w = Math.max(2, Math.round(cssW * dpr)), h = Math.max(2, Math.round(cssH * dpr));
    this.canvas.width = w; this.canvas.height = h; this.scale = Math.min(w / W, h / H); this.ox = (w - W * this.scale) / 2; this.oy = (h - H * this.scale) / 2;
  }
  draw() { drawScene(this); }

  // ---------------------------------------------------------------- entrada
  keyEvent(down: boolean, key: string) { this.down[normKey(key)] = down; }
  isDown(a: Action) { return !!this.touch[a] || this.keys[a].some((k) => k && this.down[k]); }
  private pressed(a: Action) { const n = this.isDown(a), was = !!this.prev[a]; return n && !was; }
  clearInput() { this.down = {}; this.touch = {}; }
  keyLabel(a: Action) { const k = this.keys[a].find(Boolean) ?? ""; return k === " " ? "ESPAI" : k.startsWith("Arrow") ? { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓" }[k]! : k === "Shift" ? "MAJ" : k.toUpperCase(); }

  // ---------------------------------------------------------------- colisiones
  tile(c: number, r: number): number {
    const L = this.level;
    if (c < 0 || c >= L.cols) return G;
    if (r < 0 || r >= ROWS) return E;
    return L.tiles[r * L.cols + c];
  }
  private moveX(b: Body): boolean {
    b.x += b.vx;
    const r0 = Math.floor(b.y / T), r1 = Math.floor((b.y + b.h - 0.01) / T);
    if (b.vx > 0) { const c = Math.floor((b.x + b.w) / T); for (let r = r0; r <= r1; r++) if (isSolid(this.tile(c, r))) { b.x = c * T - b.w - 0.001; b.vx = 0; return true; } }
    else if (b.vx < 0) { const c = Math.floor(b.x / T); for (let r = r0; r <= r1; r++) if (isSolid(this.tile(c, r))) { b.x = (c + 1) * T + 0.001; b.vx = 0; return true; } }
    return false;
  }
  /** Devuelve las celdas golpeadas por arriba (cabeza). */
  private moveY(b: Body, thinOk = true): { c: number; r: number }[] {
    const prevBottom = b.y + b.h; b.y += b.vy; b.onGround = false;
    const c0 = Math.floor((b.x + 1) / T), c1 = Math.floor((b.x + b.w - 1) / T), hit: { c: number; r: number }[] = [];
    if (b.vy >= 0) {
      const r = Math.floor((b.y + b.h) / T);
      for (let c = c0; c <= c1; c++) {
        const v = this.tile(c, r);
        if (isSolid(v) || (v === TH && thinOk && prevBottom <= r * T + 1)) { b.y = r * T - b.h; b.vy = 0; b.onGround = true; break; }
      }
    } else {
      const r = Math.floor(b.y / T);
      for (let c = c0; c <= c1; c++) if (isSolid(this.tile(c, r))) hit.push({ c, r });
      if (hit.length) { b.y = (r + 1) * T; b.vy = Math.max(b.vy, 0.5) ; b.vy = 1; }
    }
    return hit;
  }

  // ---------------------------------------------------------------- efectos
  popup(x: number, y: number, text: string, color = "#fff", big = false) { this.pops.push({ x, y, t: 0, text, color, big }); }
  burst(x: number, y: number, n: number, color: string, speed = 4, kind: Particle["kind"] = "dot", g = 0.15, size = 4) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (0.4 + Math.random()) * speed; this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 30 + Math.random() * 30, max: 60, size: size * (0.6 + Math.random() * 0.8), color, kind, g }); }
  }
  dust(x: number, y: number, n = 5) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.2, life: 22, max: 22, size: 5 + Math.random() * 4, color: "rgba(230,215,190,.7)", kind: "smoke", g: -0.01 }); }
  addScore(n: number) { this.score += n; }
  doShake(n: number) { if (this.settings.shake) this.shake = Math.max(this.shake, n); }
  say(h: string, t = 300) { this.hint = h; this.hintT = t; }

  // ---------------------------------------------------------------- actualización
  update() {
    this.t++; this.frame++;
    const p = this.p;
    if (this.banner > 0) this.banner--;
    if (this.hintT > 0 && --this.hintT === 0) this.hint = "";
    if (this.pressed("pause")) { this.prev.pause = true; this.setPaused(true); return; }
    this.updatePlayer();
    for (const k of ALL_ACTIONS) this.prev[k] = this.isDown(k);
    this.updateEnemies(); this.updateItems(); this.updateShots(); this.collectNotes(); this.updateArena(); this.updatePillars();
    // checkpoints
    for (const c of this.checkpoints) if (!c.on && p.x > c.x && !p.dead) { c.on = true; this.spawn = { x: c.x, y: GR * T - PH }; this.audio.sfx("check"); this.popup(c.x, GR * T - 220, "PUNT DE CONTROL", "#ffe070", true); this.burst(c.x, GR * T - 140, 16, "#ffd23c", 4, "star", 0.05); }
    // partículas y textos
    for (const q of this.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.life--; }
    this.parts = this.parts.filter((q) => q.life > 0); if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500);
    for (const q of this.pops) q.t++; this.pops = this.pops.filter((q) => q.t < 70);
    for (const r of this.rings) { r.t++; } this.rings = this.rings.filter((r) => r.t < 28);
    for (const [k, v] of this.bumps) { if (v <= 1) this.bumps.delete(k); else this.bumps.set(k, v - 1); }
    if (this.shake > 0) this.shake *= 0.88; if (this.shake < 0.3) this.shake = 0;
    // ambiente de fuego
    const th = this.level.theme;
    if ((th === "fire" || th === "cave" || th === "royal" || (th === "ember" && this.t % 2 === 0)) && this.t % 6 === 0) this.parts.push({ x: this.cam + Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 0.6, vy: -1 - Math.random() * 1.6, life: 150, max: 150, size: 2 + Math.random() * 2.5, color: "#ff9a3c", kind: "ember", g: 0 });
    if (th === "ember" && this.t % 4 === 0) this.parts.push({ x: this.cam + Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 0.8, vy: -1.2 - Math.random() * 1.8, life: 170, max: 170, size: 2 + Math.random() * 2.5, color: "#ffb347", kind: "ember", g: 0 });
    if (th === "snow" && this.t % 3 === 0) this.parts.push({ x: this.cam + Math.random() * (W + 200) - 100, y: -10, vx: -0.6 - Math.random() * 0.6, vy: 1.1 + Math.random() * 1.4, life: 420, max: 420, size: 2 + Math.random() * 2.5, color: "rgba(255,255,255,.9)", kind: "dot", g: 0 });
    this.updateCamera();
  }

  private updateCamera() {
    const p = this.p, L = this.level, levelW = L.cols * T;
    let lo = 0, hi = levelW - W;
    if (this.arenaLocked) { lo = this.arenaL; hi = Math.min(hi, this.arenaR - W); }
    const target = Math.max(lo, Math.min(hi, p.x + p.w / 2 - W * 0.42 + p.face * 70 + p.vx * 8));
    this.cam += (target - this.cam) * 0.1; this.cam = Math.max(lo, Math.min(hi, this.cam));
  }

  private updatePlayer() {
    const p = this.p, L = this.level;
    if (p.dead > 0) { this.updateDead(); return; }
    if (p.win > 0) { p.win++; const dx = this.level.goalX + 150 - (p.x + p.w / 2); if (Math.abs(dx) > 8 && p.win > 20) { p.vx += Math.sign(dx) * 0.3; p.vx = Math.max(-2.4, Math.min(2.4, p.vx)); p.face = dx > 0 ? 1 : -1; } else p.vx *= 0.6; p.vy += 0.74; this.moveY(p); this.moveX(p); if (p.win === 150) this.finishLevel(); if (p.win % 8 === 0) this.fireworks(); return; }
    if (p.invuln > 0) p.invuln--; if (p.shoot > 0) p.shoot--; if (p.fireCd > 0) p.fireCd--; if (p.squash > 0) p.squash--; if (p.dropT > 0) p.dropT--;
    if (p.star > 0 && this.t % 3 === 0) this.parts.push({ x: p.x + Math.random() * p.w, y: p.y + Math.random() * p.h, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), life: 26, max: 26, size: 3.5, color: `hsl(${Math.random() * 360},100%,65%)`, kind: "star", g: 0 });
    if (p.specialCd > 0) p.specialCd--; if (p.special > 0) { p.specialT++; if (p.specialT === 24) this.activateCharacterAbility(); if (p.specialT >= 42) { p.special = 0; p.specialT = 0; } }
    if (p.star > 0) p.star--; if (p.turbo > 0) p.turbo--; if (p.shield > 0) p.shield--; if (p.giant > 0) p.giant--;
    if (p.wings > 0) { p.wings--; if (p.wings === 180) this.say("Les ales s'esgoten!", 120); }
    const left = this.isDown("left"), right = this.isDown("right"), run = this.isDown("run"), jumpHeld = this.isDown("jump");
    const tb = p.turbo > 0 ? 1.4 : 1, accel = (run ? 0.62 : 0.48) * (p.onGround ? 1 : 0.8) * tb, max = (run ? 5.8 : 3.8) * tb;
    if (!p.pounding) {
      if (left && !right) { p.vx -= p.vx > 0 ? accel * 2.2 : accel; p.face = -1; }
      else if (right && !left) { p.vx += p.vx < 0 ? accel * 2.2 : accel; p.face = 1; }
      else p.vx *= p.onGround ? 0.78 : 0.94;
      p.vx = Math.max(-max, Math.min(max, p.vx)); if (Math.abs(p.vx) < 0.06) p.vx = 0;
    }
    // salto: coyote + buffer + altura variable
    if (this.pressed("special") && p.specialCd <= 0 && p.special === 0) { p.special = 1; p.specialT = 0; p.specialCd = 900; this.audio.sfx("power"); this.popup(p.x + p.w / 2, p.y - 24, "PREPARANT HABILITAT!", "#ffe070", true); }
    if (this.pressed("jump")) p.buffer = 9;
    if (p.buffer > 0) p.buffer--;
    p.coyote = p.onGround ? 8 : Math.max(0, p.coyote - 1);
    if (p.onGround) { p.airJumps = 0; p.stompChain = 0; }
    if (p.buffer > 0 && p.coyote > 0 && !p.pounding) {
      p.vy = (-17.8 - Math.min(1.6, Math.abs(p.vx) * 0.2)) * (p.turbo > 0 ? 1.1 : 1); p.onGround = false; p.coyote = 0; p.buffer = 0; p.jumping = true; p.squash = 0;
      this.audio.sfx("jump"); this.dust(p.x + p.w / 2, p.y + p.h, 4);
    } else if (p.buffer > 0 && !p.onGround && !p.pounding && p.airJumps < 1) {
      p.vy = -16.2; p.airJumps++; p.buffer = 0; p.flap = 14; p.jumping = true; this.audio.sfx("flap");
      this.rings.push({ x: p.x + p.w / 2, y: p.y + p.h, t: 8, r: 90 });
      for (let i = 0; i < 8; i++) this.parts.push({ x: p.x + p.w / 2 + (Math.random() - 0.5) * 60, y: p.y + 30, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2, life: 24, max: 24, size: 3, color: "#ffe9a8", kind: "star", g: 0.02 });
    }
    if (p.flap > 0) p.flap--;
    if (p.jumping && !jumpHeld && p.vy < -6) { p.vy *= 0.5; p.jumping = false; }
    if (p.vy >= 0) p.jumping = false;
    // gravedad (con planeo si hay alas)
    if (p.pounding) p.vy = Math.min(p.vy + 1.4, 22);
    else { p.vy += 0.74; if (p.wings > 0 && jumpHeld && p.vy > 2.2 && !p.onGround) p.vy = 2.2; p.vy = Math.min(p.vy, 16); }
    // atravesar plataformas finas
    if (this.pressed("down") && p.onGround && this.tile(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h + 2) / T)) === TH) { p.dropT = 14; p.y += 3; p.onGround = false; }
    // golpe de tabal
    if (this.pressed("down") && !p.onGround && p.drum && !p.pounding && p.dropT === 0) { p.pounding = true; p.vx = 0; p.vy = 6; this.audio.sfx("fire"); }
    // movimiento
    this.moveX(p);
    if (p.x < (this.arenaLocked ? this.arenaL : 0)) { p.x = this.arenaLocked ? this.arenaL : 0; p.vx = 0; }
    if (this.arenaLocked && p.x + p.w > this.arenaR) { p.x = this.arenaR - p.w; p.vx = 0; }
    const wasAir = !p.onGround, vyBefore = p.vy;
    const hits = this.moveY(p, p.dropT === 0);
    if (hits.length) this.headBump(hits);
    if (p.onGround && wasAir) {
      if (vyBefore > 6) { p.squash = 8; this.dust(p.x + p.w / 2, p.y + p.h, 6); }
      if (p.pounding) this.slam();
    }
    // registro de punto seguro
    if (p.onGround) { const cL = Math.floor((p.x - 8) / T), cR = Math.floor((p.x + p.w + 8) / T), rr = Math.floor((p.y + p.h + 2) / T); if (isSolid(this.tile(cL, rr)) && isSolid(this.tile(cR, rr))) { if (++this.safeT > 14) this.lastSafe = { x: p.x, y: p.y }; } else this.safeT = 0; }
    // disparar
    (["slot1", "slot2", "slot3"] as Action[]).forEach((a, i) => { if (this.pressed(a)) this.useSlot(i); });
    if (this.invMsg > 0) this.invMsg--;
    this.syncSong();
    if (this.pressed("fire")) {
      if (p.fire && p.fireCd === 0 && this.shots.filter((s) => !s.hostile).length < 3 && !p.pounding) {
        p.fireCd = 16; p.shoot = 14; this.audio.sfx("fire");
        this.shots.push({ x: p.x + p.w / 2 + p.face * 40, y: p.y + 34, vx: p.face * 10 + p.vx * 0.3, vy: 1, life: 110, r: 11, hostile: false, kind: "ball" });
        this.burst(p.x + p.w / 2 + p.face * 48, p.y + 34, 6, "#ffb13c", 3, "dot", 0.05, 3);
      } else if (!p.fire && this.hintT === 0) this.say("Necessites la gralla de foc (caixa ♪)", 120);
    }
    // animación
    if (p.onGround && Math.abs(p.vx) > 0.5) { p.anim += Math.abs(p.vx) * 0.1; p.idleT = 0; if (this.t % 9 === 0 && Math.abs(p.vx) > 4) this.dust(p.x + p.w / 2 - p.face * 10, p.y + p.h, 1); } else if (p.onGround) { p.idleT++; p.anim = 0; } else p.idleT = 0;
    // caída al vacío
    if (p.y > H + 120) this.fall();
    // pickups
    this.collectPickups();
    // meta
    const gx = L.goalX;
    if (this.goalOpen && p.win === 0 && p.x + p.w > gx + 100 && p.x < gx + 200 && p.onGround) { p.win = 1; this.audio.stopMusic(); this.audio.sfx("win"); this.popup(p.x, p.y - 40, "NIVELL SUPERAT!", "#ffe070", true); }
    else if (!this.goalOpen && p.x + p.w > gx + 100 && this.goalHit === 0) { this.goalHit = 120; { const v = this.boss?.bossVariant ?? "dragon"; this.say(`${BOSS_LABEL[v]} guarda la porta! Derrota-${v === "dragon" ? "'l" : "la"}!`, 180); } }
    if (this.goalHit > 0) this.goalHit--;
  }

  private updateDead() {
    const p = this.p; p.dead++;
    p.vy += 0.6; p.y += p.vy; if (p.dead % 5 === 0) this.parts.push({ x: p.x + p.w / 2 + (Math.random() - 0.5) * 40, y: p.y + 20, vx: (Math.random() - 0.5), vy: -1.4, life: 40, max: 40, size: 8, color: "rgba(60,50,50,.6)", kind: "smoke", g: -0.02 });
    if (p.dead === 90) {
      this.lives--;
      if (this.lives < 0) { this.ended = true; this.audio.stopMusic(); this.onEvent({ type: "gameover", score: this.score, levelIndex: this.levelIndex, notes: this.noteCount, kills: this.kills, time: this.t / 60 }); return; }
      this.respawn(this.spawn.x, GR * T - PH, 3);
    }
  }
  private respawn(x: number, y: number, hp: number) {
    const keepFire = false; void keepFire;
    this.p = this.newPlayer(x, y); this.p.hp = hp; this.p.invuln = 150; this.shots = this.shots.filter((s) => !s.hostile); this.cam = Math.max(0, x - W * 0.4);
    this.say(`Vides restants: ${this.lives}`, 120); this.audio.startMusic(this.level.theme);
  }
  private activateCharacterAbility() {
    const p = this.p, x = p.x + p.w / 2, y = p.y + p.h / 2;
    if (this.characterId === "robafaves") {
      this.burst(x, y, 42, "#d7b45b", 8, "ring", 0.01, 8);
      for (const enemy of this.enemies) if (enemy.state === "alive" && Math.hypot(enemy.x + enemy.w / 2 - x, enemy.y + enemy.h / 2 - y) < 260) this.damage(enemy, enemy.kind === "boss" ? 3 : 2, "special");
      this.popup(x, y - 55, "TORBELLÍ GEGANT!", "#ffe070", true);
    } else if (this.characterId === "geganta") {
      p.shield = Math.max(p.shield, 360); this.burst(x, y, 30, "#ff8fc7", 5, "star", 0.02, 6);
      this.popup(x, y - 55, "VELO DE FLORS!", "#ffb9df", true);
    } else if (this.characterId === "manelo") {
      const dir = p.face; this.shots.push({ x: x + dir * 30, y, vx: dir * 10, vy: 0, life: 45, r: 28, hostile: false, kind: "spark" });
      this.burst(x + dir * 50, y, 22, "#f2d18a", 6, "star", 0.02, 5); this.popup(x, y - 55, "ESTOCADA DEL PERGAMÍ!", "#f2d18a", true);
    } else if (this.characterId === "aliga") {
      p.wings = Math.max(p.wings, 480); p.vy = -12; this.burst(x, y, 50, "#cfeeff", 10, "ring", 0, 8); this.doShake(10);
      const near = this.enemies.filter((q) => q.state === "alive" && Math.abs(q.x + q.w / 2 - x) < 600);
      for (const q of near) { if (q.kind !== "boss") q.x += Math.sign(q.x - x) * 70; this.damage(q, 1, "special"); }
      for (const q of near.slice(0, 3)) this.bolts.push({ x: q.x + q.w / 2, t: 12, hostile: false });
      for (const d of [-1, 1]) this.twisters.push({ x, vx: d * 6, t: 80, hostile: false });
      this.popup(x, y - 55, "TEMPESTA DE L'ÀLIGA!", "#bfe6ff", true);
    } else {
      for (const q of this.enemies) if (q.state === "alive" && Math.hypot(q.x + q.w / 2 - x, q.y + q.h / 2 - y) < 190) this.damage(q, 2, "special");
      p.turbo = Math.max(p.turbo, 240); p.vy = Math.min(p.vy, -10); this.burst(x, y, 26, "#ff9bcf", 6, "note", 0.02, 5);
      this.popup(x, y - 55, "DANSA DE FLORS!", "#ffb9df", true);
    }
  }

  private fall() {
    const p = this.p; this.audio.sfx("hurt");
    p.hp--; if (p.hp <= 0) { this.kill(); return; }
    const s = this.lastSafe; this.p = { ...this.newPlayer(s.x, s.y - 4), hp: p.hp, fire: p.fire, wings: p.wings, drum: p.drum, star: p.star, turbo: p.turbo, shield: p.shield, giant: p.giant, invuln: 130 };
    this.popup(this.p.x, this.p.y - 30, "-1 ♥", "#ff6b6b", true);
  }
  kill() {
    const p = this.p; if (p.dead) return; p.dead = 1; p.vy = -11; p.vx = 0; p.hp = 0; p.fire = false; p.wings = 0; p.drum = false; p.star = 0; p.turbo = 0; p.shield = 0; p.giant = 0; p.pounding = false; this.deaths++; this.order = [];
    this.audio.sfx("lose"); this.audio.stopMusic(); this.doShake(8); this.burst(p.x + p.w / 2, p.y + 40, 24, "#ff8a2c", 6, "ember", 0.1, 4);
  }
  /** force: el golpe quita vida aunque lleves un poder (rayos y tornados). */
  hurt(fromX: number, force = false) {
    const p = this.p;
    if (p.invuln > 0 || p.dead || p.win || p.pounding || p.star > 0 || p.giant > 0) return;
    const dir = p.x + p.w / 2 < fromX ? -1 : 1;
    if (p.shield > 0) { p.shield = 0; p.invuln = 70; p.vx = dir * 4; this.audio.sfx("stomp"); this.popup(p.x, p.y - 20, "ESCUT!", "#d9a8ff", true); this.burst(p.x + p.w / 2, p.y + 45, 22, "#c58cff", 6, "star", 0.04); this.doShake(4); return; }
    p.vx = dir * 6; p.vy = -9; p.onGround = false; p.jumping = false; p.invuln = 120;
    if (!force && (p.fire || p.wings > 0 || p.drum || p.turbo > 0)) {
      // Rebre un cop ja no elimina el poder: només en consumeix 2 segons.
      if (p.wings > 0) p.wings = Math.max(1, p.wings - 120);
      if (p.turbo > 0) p.turbo = Math.max(1, p.turbo - 120);
      this.audio.sfx("hurt"); this.popup(p.x, p.y - 20, "PODER MANTINGUT · -2 s", "#ffb347", true); this.doShake(6); return;
    }
    p.hp--; this.audio.sfx("hurt"); this.doShake(8); this.burst(p.x + p.w / 2, p.y + 40, 10, "#ff4d4d", 4);
    if (p.hp <= 0) this.kill(); else this.popup(p.x, p.y - 20, "-1 ♥", "#ff6b6b", true);
  }

  private headBump(hits: { c: number; r: number }[]) {
    const p = this.p, cx = p.x + p.w / 2;
    hits.sort((a, b) => Math.abs(a.c * T + T / 2 - cx) - Math.abs(b.c * T + T / 2 - cx));
    const { c, r } = hits[0], v = this.tile(c, r), key = r * this.level.cols + c;
    this.bumps.set(key, 10);
    for (const e of this.enemies) if (e.state === "alive" && e.kind !== "dragon" && e.kind !== "aliga" && e.kind !== "boss" && Math.abs(e.y + e.h - r * T) < 8 && e.x + e.w > c * T && e.x < (c + 1) * T) this.damage(e, 1, "bump");
    if (v === 3) {
      this.level.tiles[key] = U; const content = this.level.boxes[key] as BoxContent; this.audio.sfx("box");
      this.burst(c * T + T / 2, r * T, 8, "#ffd23c", 3, "star", 0.1);
      if (content === "money") { this.noteCount++; this.addScore(100); this.coinFx.push({ x: c * T + T / 2, y: r * T, t: 0 }); this.audio.sfx("coin"); this.popup(c * T + 20, r * T - 40, "+100", "#ffe070"); }
      else this.items.push({ type: content, x: c * T + 4, y: r * T, w: T - 8, h: T - 8, vx: 0, vy: 0, onGround: false, rise: 28, baseY: r * T, t: 0 });
      this.boxCells = this.boxCells.filter((i) => i !== key);
    } else this.audio.sfx("box");
  }

  // ---------------------------------------------------------------- objetos
  private updateItems() {
    for (const it of this.items) {
      it.t++;
      if (it.rise > 0) { it.rise--; it.y = it.baseY - (1 - it.rise / 28) * (T - 4) - 0; continue; }
      it.vy += 0.5; if (it.type === "heart") it.vx = 0;
      this.moveX(it); this.moveY(it);
      if (it.type === "heart" && it.onGround && it.t % 70 === 0) it.vy = -6;
    }
    this.items = this.items.filter((i) => i.y < H + 100);
  }
  private addInv(type: Power): boolean {
    const i = this.inv.indexOf(null);
    if (i < 0) { if (this.invMsg === 0) { this.invMsg = 90; this.popup(this.p.x, this.p.y - 20, "INVENTARI PLE", "#ff9a8a", true); } return false; }
    this.inv[i] = type; return true;
  }
  /** Activa el poder (consumido desde el inventario). */
  private isActive(t: Power) {
    const p = this.p;
    return t === "fire" ? p.fire : t === "wings" ? p.wings > 0 : t === "drum" ? p.drum : t === "gold" ? p.star > 0 : t === "green" ? p.turbo > 0 : t === "purple" ? p.shield > 0 : p.giant > 0;
  }
  /** Activa el poder (consumido desde el inventario). */
  private activate(type: Power) {
    const p = this.p, x = p.x + p.w / 2, y = p.y + 20;
    const col = { fire: "#ff9a3c", wings: "#ffe9a8", drum: "#d9a066", gold: "#ffd23c", green: "#5cff8a", purple: "#c58cff", red: "#ff5a4f" }[type];
    this.audio.sfx("power"); this.burst(x, y, 24, col, 5, "star", 0.04);
    const k = (a: Action) => this.keyLabel(a);
    if (type === "fire") { p.fire = true; this.popup(x, y - 30, "GRALLA DE FOC!", "#ffe070", true); this.say(`${k("fire")}: dispara boles de foc amb la gralla`, 260); }
    if (type === "wings") { p.wings = 1500; this.popup(x, y - 30, "ALES D'ÀLIGA!", "#ffe070", true); this.say(`Ales: mantén ${k("jump")} en l'aire per planejar`, 300); }
    if (type === "drum") { p.drum = true; this.popup(x, y - 30, "TABAL!", "#ffe070", true); this.say(`Tabal: ${k("down")} en l'aire per fer un cop de tabal`, 300); }
    if (type === "gold") { p.star = 600; this.popup(x, y - 30, "INVENCIBLE!", "#ffe070", true); this.say("Gralla daurada: invencible 10 segons, els enemics cauen en tocar-te", 300); }
    if (type === "green") { p.turbo = 900; this.popup(x, y - 30, "TURBO!", "#9dff9a", true); this.say("Gralla verda: més velocitat i salt més alt 15 segons", 300); }
    if (type === "purple") { p.shield = 1200; this.popup(x, y - 30, "ESCUT!", "#d9a8ff", true); this.say("Gralla lila: l'escut para el proper cop", 300); }
    if (type === "red") { p.giant = 720; this.popup(x, y - 30, "MODE GEGANT!", "#ff8a7a", true); this.say("Gralla vermella: ets un gegant 12 segons, tomba tot el que toquis", 300); this.doShake(6); }
    this.order = this.order.filter((t) => t !== type); this.order.push(type);
  }
  useSlot(i: number) {
    const p = this.p, t = this.inv[i]; if (!t || p.dead || p.win) return;
    if ((t === "fire" || t === "drum" || t === "purple") && this.isActive(t)) { this.popup(p.x, p.y - 20, "JA ACTIU", "#ffd9a0"); return; }
    this.inv[i] = null; this.activate(t);
  }
  private applyPower(type: PickupType, x: number, y: number): boolean {
    const p = this.p;
    if (type === "heart") { this.addScore(500); if (p.hp < 5) p.hp++; else this.addScore(500); this.audio.sfx("heart"); this.popup(x, y - 30, "+1 ♥", "#ff7b8a", true); this.burst(x, y, 12, "#ff6b8a", 3, "star", 0.05); return true; }
    if (!this.addInv(type)) return false;
    const names: Record<Power, string> = { fire: "GRALLA DE FOC", wings: "ALES D'ÀLIGA", drum: "TABAL", gold: "GRALLA DAURADA", green: "GRALLA VERDA", purple: "GRALLA LILA", red: "GRALLA VERMELLA" };
    if ((GRALLA_COLORS as readonly string[]).includes(type)) { this.grallas[type] = true; this.addScore(1000); this.audio.sfx("gralla"); this.doShake(3); } else { this.addScore(500); this.audio.sfx("heart"); }
    this.burst(x, y, 18, "#ffe9a8", 4, "star", 0.04);
    this.popup(x, y - 30, names[type], "#ffe070", true);
    this.say(`Inventari: prem ${this.keyLabel("slot1")}, ${this.keyLabel("slot2")} o ${this.keyLabel("slot3")} per usar l'objecte`, 300);
    return true;
  }
  /** Música: jefe > último poder activado. Se detiene al acabarse el poder. */
  private syncSong() {
    const p = this.p; let want: string | null = null;
    if (!p.dead && !p.win) {
      const boss = this.arenaLocked && this.boss?.state === "alive" ? BOSS_SONGS[this.levelIndex] : undefined;
      if (boss) want = this.boss!.bossVariant === "aliga" && this.boss!.hp < this.boss!.maxHp / 2 ? boss.replace("Aliga.mp3", "AligaX2.mp3") : boss;
      else { this.order = this.order.filter((t) => this.isActive(t)); const last = this.order[this.order.length - 1]; if (last) want = powerSong(last); }
    }
    if (want !== this.song) { this.song = want; this.audio.setPowerSong(want, FALLBACK_SONG); }
  }
  private collectPickups() {
    const p = this.p, px = p.x + p.w / 2, py = p.y + p.h / 2;
    for (const it of this.items) if (it.rise === 0 && Math.abs(it.x + it.w / 2 - px) < 44 && Math.abs(it.y + it.h / 2 - py) < 62) { if (this.applyPower(it.type, it.x + it.w / 2, it.y)) it.y = H + 500; }
    for (const k of this.pickups) {
      if (k.got) continue;
      const bob = Math.sin(this.t * 0.06 + k.ph) * 5;
      if (Math.abs(k.x - px) < 38 && Math.abs(k.y + bob - py) < 70) {
        if (this.applyPower(k.type, k.x, k.y)) k.got = true;
      }
    }
  }
  private collectNotes() {
    const p = this.p, px = p.x + p.w / 2, py = p.y + p.h / 2;
    for (const n of this.notes) if (!n.got && Math.abs(n.x - px) < 38 && Math.abs(n.y - py) < 58) {
      n.got = true; this.noteCount++; this.addScore(50); this.audio.sfx("coin");
      this.burst(n.x, n.y, 5, "#ffe070", 3, "star", 0.03, 3);
    }
    for (const c of this.coinFx) c.t++; this.coinFx = this.coinFx.filter((c) => c.t < 30);
  }

  // ---------------------------------------------------------------- disparos
  private updateShots() {
    const p = this.p;
    for (const b of this.bolts) {
      b.t--;
      if (b.t !== 0) continue;
      this.audio.sfx("slam"); this.doShake(7); this.burst(b.x, GR * T, 16, "#fff7a8", 6, "star", 0.1);
      if (b.hostile) { if (Math.abs(p.x + p.w / 2 - b.x) < 42) this.hurt(b.x, true); }
      else for (const q of this.enemies) if (q.state === "alive" && Math.abs(q.x + q.w / 2 - b.x) < 70) this.damage(q, 2, "special");
    }
    this.bolts = this.bolts.filter((b) => b.t > -14);
    for (const w of this.twisters) {
      w.x += w.vx; w.t--;
      if (w.hostile) {
        const dx = w.x - (p.x + p.w / 2);
        if (p.dead || p.win) continue;
        if (Math.abs(dx) < 42 && p.y + p.h > GR * T - 115) { const safe = p.invuln > 0; this.hurt(w.x, true); if (!safe && !p.dead) p.vy = -13; }
      } else for (const q of this.enemies) if (q.state === "alive" && !q.hitCd && Math.abs(q.x + q.w / 2 - w.x) < q.w / 2 + 40 && q.y + q.h > GR * T - 150) { this.damage(q, 2, "special"); q.hitCd = 40; }
    }
    this.twisters = this.twisters.filter((w) => w.t > 0);
    for (const s of this.shots) {
      s.life--;
      if (s.kind === "spark" && !s.hostile) {
        s.x += s.vx;
        for (const e of this.enemies) if (e.state === "alive" && !e.hitCd && s.x + s.r > e.x && s.x - s.r < e.x + e.w && s.y + s.r > e.y && s.y - s.r < e.y + e.h) { this.damage(e, 2, "special"); e.hitCd = 30; }
        for (const h of this.shots) if (h.hostile && Math.hypot(h.x - s.x, h.y - s.y) < h.r + s.r) h.life = 0;
      } else if (s.kind === "ball" && !s.hostile) {
        const b: Body = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2, vx: s.vx, vy: s.vy + 0.55, onGround: false };
        const hx = this.moveX(b); const before = b.vy; this.moveY(b);
        if (b.onGround) b.vy = -7.2; else if (b.vy === 1 && before < 0) { s.life = 0; }
        if (hx) { s.life = 0; this.burst(s.x, s.y, 8, "#ffb13c", 3); }
        s.x = b.x + s.r; s.y = b.y + s.r; s.vx = b.vx || (hx ? 0 : s.vx); s.vy = b.vy;
        if (this.t % 2 === 0) this.parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: 14, max: 14, size: 7, color: "rgba(255,150,40,.7)", kind: "dot", g: 0 });
        for (const e of this.enemies) {
          if (e.state !== "alive" || (e.kind === "boss" && this.bossIntro > 0)) continue;
          if (s.x > e.x && s.x < e.x + e.w && s.y > e.y && s.y < e.y + e.h) { s.life = 0; this.burst(s.x, s.y, 10, "#ffb13c", 4); this.damage(e, 1, "fire"); break; }
        }
        if (s.y > H + 50) s.life = 0;
      } else {
        s.x += s.vx; s.y += s.vy; if (s.kind === "flame") s.vy += 0.03;
        if (isSolid(this.tile(Math.floor(s.x / T), Math.floor(s.y / T)))) { s.life = 0; this.burst(s.x, s.y, 5, "#ff7b2c", 2); }
        if (this.t % 2 === 0) this.parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5), vy: -0.5, life: 16, max: 16, size: s.r * 0.7, color: "rgba(255,120,40,.6)", kind: "dot", g: -0.02 });
        if (!p.dead && Math.hypot(s.x - (p.x + p.w / 2), s.y - (p.y + p.h / 2)) < s.r + 22 && Math.abs(s.y - (p.y + p.h / 2)) < p.h / 2 + s.r) { s.life = 0; this.hurt(s.x); }
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
  }

  // ---------------------------------------------------------------- enemigos
  damage(e: Enemy, dmg: number, how: "stomp" | "fire" | "bump" | "slam" | "special") {
    if (e.state !== "alive" || e.hitCd > 0) return;
    if (e.kind === "boss") { if (this.bossIntro > 0) return; e.hitCd = how === "fire" ? 10 : 30; e.hp -= dmg; e.flash = 10; this.audio.sfx("boss"); this.doShake(how === "fire" ? 2 : 8); this.burst(e.x + e.w / 2, e.y + e.h / 2, 12, "#ffb13c", 5); this.addScore(300); if (e.hp <= 0) this.killBoss(e); return; }
    e.hp -= dmg; e.flash = 8;
    if (e.hp > 0) { e.hitCd = 14; this.audio.sfx("stomp"); this.addScore(150); this.burst(e.x + e.w / 2, e.y + e.h / 2, 8, "#ffb13c", 3); return; }
    this.kills++; const pts = how === "stomp" ? 200 * Math.max(1, this.p.stompChain) : 300; this.addScore(pts);
    this.popup(e.x + e.w / 2, e.y - 10, `+${pts}`, "#fff");
    this.audio.sfx("stomp");
    if (how === "stomp" && (e.kind === "dev" || e.kind === "mage")) { e.state = "squash"; e.t = 0; e.vx = 0; }
    else { e.state = "dying"; e.t = 0; e.vy = -9; e.vx = (e.x + e.w / 2 < this.p.x + this.p.w / 2 ? -1 : 1) * 2.5; }
    this.burst(e.x + e.w / 2, e.y + e.h / 2, 12, how === "fire" ? "#ffb13c" : "#ffe9a8", 5, "star", 0.1);
    if (Math.random() < 0.12 && e.kind !== "dragon") this.items.push({ type: "heart", x: e.x, y: e.y, w: T - 8, h: T - 8, vx: 0, vy: -5, onGround: false, rise: 0, baseY: e.y, t: 0 });
  }
  private killBoss(e: Enemy) {
    e.state = "dying"; e.t = 0; e.vx = 0; e.vy = 0; this.kills++; this.addScore(5000); this.goalOpen = true; this.arenaLocked = false;
    this.popup(e.x + e.w / 2, e.y - 30, "+5000", "#ffe070", true); this.audio.sfx("win"); this.doShake(16);
    this.say(`${BOSS_LABEL[e.bossVariant]} ha caigut! Corre cap a la basílica!`, 360);
    this.shots = this.shots.filter((s) => !s.hostile);
    for (const o of this.enemies) if (o !== e && o.state === "alive") this.damage(o, 9, "slam");
  }
  slam() {
    const p = this.p, cx = p.x + p.w / 2; p.pounding = false; p.invuln = Math.max(p.invuln, 20);
    this.audio.sfx("slam"); this.doShake(14); this.rings.push({ x: cx, y: p.y + p.h, t: 0, r: 300 });
    this.burst(cx, p.y + p.h, 24, "#e8d3a0", 7, "dot", 0.2, 5);
    for (const e of this.enemies) {
      if (e.state !== "alive") continue;
      const dx = Math.abs(e.x + e.w / 2 - cx), dy = Math.abs(e.y + e.h - (p.y + p.h));
      if (e.kind === "boss") { if (dx < 380 && dy < 220) this.damage(e, 2, "slam"); }
      else if (dx < 300 && dy < 200) this.damage(e, 2, "slam");
    }
  }

  private updateEnemies() {
    const p = this.p, camL = this.cam - 500, camR = this.cam + W + 500, d = this.level.difficulty;
    for (const e of this.enemies) {
      if (e.hitCd > 0) e.hitCd--; if (e.flash > 0) e.flash--;
      if (e.state === "squash") { e.t++; continue; }
      if (e.state === "dying") {
        e.t++;
        if (e.kind === "boss") { if (e.t % 6 === 0) { this.burst(e.x + Math.random() * e.w, e.y + Math.random() * e.h, 8, "#ff9a3c", 6, "ember", 0.05, 6); this.doShake(5); } if (e.t === 140) { this.pickups.push({ type: "heart", x: e.x + e.w / 2, y: e.y + e.h, got: false, ph: 0 }); } continue; }
        e.vy += 0.6; e.y += e.vy; e.x += e.vx; continue;
      }
      const near = e.x > camL && e.x < camR || (e.kind === "boss" && this.arenaLocked);
      if (!near) continue;
      e.t++;
      if (e.kind === "dev") this.aiDev(e);
      else if (e.kind === "mage") this.aiMage(e, d);
      else if (e.kind === "aliga") this.aiAliga(e);
      else if (e.kind === "diablesa") this.aiDiablesa(e);
      else if (e.kind === "dragon" || e.kind === "dragalio") this.aiDragon(e, d);
      else if (e.kind === "bull" || e.kind === "bull2") this.aiBull(e, d);
      else if (e.kind === "momerota" || e.kind === "momeroteta") this.aiMomerota(e, d);
      else this.aiBoss(e, d);
      if (e.y > H + 150) { e.state = "dying"; e.t = 999; }
      // contacto con el jugador
      if (p.dead || p.win || e.state !== "alive") continue;
      if (e.kind === "boss" && this.bossIntro > 0) continue;
      const hx = e.kind === "dragon" || e.kind === "dragalio" || e.kind === "boss" ? 0.12 : 0;
      const ex0 = e.x + e.w * hx, ex1 = e.x + e.w * (1 - hx);
      if (p.x + p.w > ex0 && p.x < ex1 && p.y + p.h > e.y && p.y < e.y + e.h) {
        const topZone = e.kind === "boss" ? 70 : (e.kind === "dragon" || e.kind === "dragalio") ? 36 : 32;
        if (p.pounding || p.star > 0 || p.giant > 0) { this.damage(e, e.kind === "boss" ? 1 : 2, "slam"); continue; }
        if (p.vy > 0.8 && p.y + p.h - e.y < topZone + p.vy) {
          p.stompChain++; this.damage(e, e.kind === "boss" ? 2 : 1, "stomp");
          p.vy = this.isDown("jump") ? -14.5 : -9.5; p.jumping = this.isDown("jump"); p.airJumps = Math.max(0, p.airJumps - 1); p.onGround = false;
        } else this.hurt(e.x + e.w / 2);
      }
    }
    this.enemies = this.enemies.filter((e) => !(e.state === "squash" && e.t > 30) && !(e.state === "dying" && e.kind !== "boss" && e.t > 90) && !(e.state === "dying" && e.t === 999));
  }
  private aiDev(e: Enemy) {
    e.vy += 0.6; const dirV = e.vx === 0 ? -1 : Math.sign(e.vx);
    const spd = 1.0 + this.level.difficulty * 0.15;
    e.vx = dirV * spd; e.dir = dirV as 1 | -1;
    const hitX = this.moveX(e); this.moveY(e, true);
    if (hitX) { e.vx = -dirV * spd; e.dir = -dirV as 1 | -1; }
    if (e.edge && e.onGround) { const cf = Math.floor((e.x + (dirV > 0 ? e.w + 6 : -6)) / T), rf = Math.floor((e.y + e.h + 4) / T); if (!isSolid(this.tile(cf, rf)) && this.tile(cf, rf) !== TH) { e.vx = -dirV * spd; e.dir = -dirV as 1 | -1; } }
  }
  private aiMage(e: Enemy, d: number) {
    const p = this.p; e.vy += 0.6; this.moveY(e, true);
    e.dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
    const dist = Math.abs(p.x - e.x);
    if (dist < 700 && Math.abs(p.y - e.y) < 260) {
      e.timer--; if (e.timer === 28) e.fireT = 28;
      if (e.timer <= 0) { e.timer = Math.max(70, 150 - d * 14); e.fireT = 0; this.shots.push({ x: e.x + e.w / 2 + e.dir * 46, y: e.y + 30, vx: e.dir * (3.6 + d * 0.3), vy: 0, life: 220, r: 12, hostile: true, kind: "spark" }); this.audio.sfx("fire"); }
    }
    if (e.fireT > 0) e.fireT--;
  }
  private aiDragon(e: Enemy, d: number) {
    const p = this.p, px = e.homeX + Math.sin(e.t * 0.012 + e.phase) * e.range;
    const nx = e.homeX + Math.sin((e.t + 1) * 0.012 + e.phase) * e.range; e.dir = nx > px ? 1 : -1;
    e.x = px - e.w / 2; e.y = e.homeY - 35 + Math.sin(e.t * 0.05 + e.phase) * 28;
    e.timer--;
    const near = Math.abs(p.x - e.x) < 760;
    if (e.timer === 44 && near) e.fireT = 44;
    if (e.fireT > 0) {
      e.dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1; // te mira mientras carga
      e.fireT--;
      if (e.fireT === 12) {
        const mx = e.x + e.w / 2 + e.dir * 80, my = e.y + 30, n = d >= 3 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const a = Math.atan2(p.y + p.h / 2 - my, p.x + p.w / 2 - mx) + (n === 2 ? (i ? 0.22 : -0.22) : 0), sp = 5 + d * 0.3;
          this.shots.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 150, r: 17, hostile: true, kind: "flame" });
        }
        this.audio.sfx("fire"); this.burst(mx, my, 10, "#ff9a3c", 4, "ember", 0.02, 4);
      }
    }
    if (e.timer <= 0) e.timer = Math.max(100, 190 - d * 18);
  }
  private aiBull(e: Enemy, d: number) {
    const p = this.p, speed = (e.kind === "bull2" ? 2.5 : 1.8) + d * 0.2;
    e.dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
    e.vx = e.dir * speed; e.vy += 0.55;
    this.moveX(e); this.moveY(e, true);
    e.timer--;
    if (e.timer === 38) e.fireT = 38;
    if (e.fireT > 0) {
      e.fireT--;
      if (e.fireT === 10) {
        const mx = e.x + e.w / 2 + e.dir * 42, my = e.y + 20;
        this.shots.push({ x: mx, y: my, vx: e.dir * 5.2, vy: -0.5, life: 120, r: 13, hostile: true, kind: "flame" });
        this.burst(mx, my, 9, "#ff8a32", 4, "ember", 0.02, 4); this.audio.sfx("fire");
      }
    }
    if (e.timer <= 0) e.timer = Math.max(90, 150 - d * 8);
  }
  /** Momerota / Momeroteta pequeñas: persiguen por el suelo y sueltan fuegos artificiales. */
  private aiMomerota(e: Enemy, d: number) {
    const p = this.p, big = e.kind === "momeroteta", dist = p.x + p.w / 2 - (e.x + e.w / 2);
    e.vy += 0.6;
    if (Math.abs(dist) < 720 && Math.abs(p.y - e.y) < 320) {
      e.dir = dist < 0 ? -1 : 1; e.vx = e.dir * ((big ? 1.9 : 1.5) + d * 0.12);
      e.timer--;
      if (e.timer === 40) e.fireT = 40;
    } else e.vx = e.dir * 0.8;
    if (e.fireT > 0) {
      e.vx *= 0.3; e.fireT--;
      if (e.fireT === 12) {
        const mx = e.x + e.w / 2 + e.dir * 70, my = e.y + 28, n = big ? 3 : 2;
        for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.28; this.shots.push({ x: mx, y: my, vx: Math.cos(a) * 5.6 * e.dir, vy: Math.sin(a) * 5.6 - 0.6, life: 110, r: 14, hostile: true, kind: "flame" }); }
        this.burst(mx, my, 12, "#ffd05a", 5, "ember", 0.02, 5); this.audio.sfx("fire");
      }
    }
    if (e.timer <= 0) e.timer = Math.max(110, 190 - d * 10);
    const hitX = this.moveX(e); this.moveY(e, true);
    if (hitX) e.dir = (e.dir * -1) as 1 | -1;
  }
  /** Jefes Momerota/Momeroteta: caminan por el suelo, sueltan fuegos artificiales y embisten de pared a pared. */
  private aiGroundBoss(e: Enemy, d: number) {
    const p = this.p, cx = e.x + e.w / 2, hpf = e.hp / e.maxHp, phase = hpf > 0.6 ? 1 : hpf > 0.3 ? 2 : 3;
    const big = e.bossVariant === "momeroteta", spd = ([1.7, 2.3, 3][phase - 1]) * (big ? 1.15 : 1);
    e.vy = Math.min(e.vy + 0.7, 18);
    if (this.bossIntro > 0) { // cae desde arriba al empezar el combate
      this.bossIntro--; e.vx = 0; this.groundBoss(e);
      if (e.onGround && e.air) { e.air = false; this.doShake(14); this.audio.sfx("slam"); this.burst(cx, e.y + e.h, 22, "#e8d3a0", 7, "dot", 0.2, 5); }
      else if (!e.onGround) e.air = true;
      return;
    }
    e.t++;
    if (e.mode === 0) { // camina hacia ti y dispara
      e.dir = p.x + p.w / 2 < cx ? -1 : 1; e.vx = e.dir * spd; e.timer--;
      if (e.timer === 40) e.fireT = 54;
      if (e.fireT > 0) {
        e.vx *= 0.25; e.fireT--;
        if (e.fireT === 42 || e.fireT === 25 || e.fireT === 8) {
          const power = big ? 8 : 7, mx = cx + e.dir * 150, my = e.y + 60;
          for (const spread of [-0.3, 0, 0.3]) this.shots.push({ x: mx, y: my, vx: Math.cos(spread) * power * e.dir, vy: Math.sin(spread) * power - 1, life: 105, r: 23, hostile: true, kind: "flame" });
          this.burst(mx, my, 20, "#ffd05a", 6, "ember", 0.01, 6); this.audio.sfx("fire");
        }
      }
      if (e.timer <= 0) { e.timer = 150 - phase * 20; e.aux++;
        if (phase >= 2 && e.aux % 3 === 0) { // HABILIDAD ESPECIAL
          e.mode = 2; e.t = 0; e.fireT = 0; e.vx = 0; e.slams = 0; e.wait = 40; e.dir = p.x + p.w / 2 < cx ? -1 : 1;
          this.popup(cx, e.y - 20, big ? "SALT SÍSMIC!" : "PLUJA DE COETS!", "#ffb34d", true); this.audio.sfx("boss");
          if (!big) this.spawnRockets(3);
        } else if (e.aux % 2 === 0 || phase === 3) { e.mode = 1; e.t = 0; e.fireT = 1; e.dir = p.x + p.w / 2 < cx ? -1 : 1; this.audio.sfx("boss"); }
      }
      if (phase >= 2 && this.t % 600 === 0 && this.enemies.filter((o) => o.kind === "dev" && o.state === "alive").length < 3) {
        const side = Math.random() < 0.5 ? this.arenaL + 80 : this.arenaR - 120; this.addEnemy({ kind: "dev", x: side, y: GR * T, edge: false }); this.burst(side + 20, GR * T - 40, 14, "#ff7b2c", 4, "ember");
      }
    } else if (e.mode === 1) { // embestida: avisa (cabeza agachada) y corre hasta la pared
      if (e.t < 42) { e.vx = 0; if (e.t % 5 === 0) this.burst(cx - e.dir * 100, e.y + e.h, 3, "#e8d3a0", 3, "smoke", -0.02, 7); }
      else {
        e.vx = e.dir * (9 + phase * 1.5); if (e.t % 4 === 0) this.dust(cx - e.dir * 120, e.y + e.h, 2);
        if (e.t > 150) { e.mode = 3; e.t = 0; e.fireT = 0; }
      }
    } else if (e.mode === 2) {
      if (!big) { // MOMEROTA — pluja de coets: cohets que caen por todo el mapa y explotan
        e.vx = 0;
        if (e.t < 330 && e.t % (phase === 3 ? 12 : 18) === 0) this.spawnRockets(1);
        if (e.t >= 400) { e.mode = 0; e.t = 0; e.timer = 100; }
      } else { // MOMEROTETA — salt sísmic: 3 saltos hacia ti; cada aterrizaje lanza ondas de fuego por el suelo
        if (e.onGround) {
          if (e.air) { // aterriza: onda expansiva
            e.air = false; e.vx = 0; e.slams = (e.slams ?? 0) + 1; e.wait = 28; this.groundWaves(e);
            if (phase === 3) this.spawnRockets(2);
          } else if ((e.wait ?? 0) > 0) { e.wait = (e.wait ?? 0) - 1; e.vx = 0; }
          else if ((e.slams ?? 0) < 3) { e.dir = p.x + p.w / 2 < cx ? -1 : 1; e.vx = e.dir * 4.6; e.vy = -17; e.air = true; this.audio.sfx("flap"); }
          else { e.mode = 0; e.t = 0; e.timer = 100; e.vx = 0; }
        }
      }
    } else { // mode 3: aturdida tras la embestida (momento de pisarla)
      e.vx *= 0.8; e.fireT = 0;
      if (e.t > 55) { e.mode = 0; e.t = 0; e.timer = 80; }
    }
    e.x += e.vx; this.groundBoss(e);
    if (e.x < this.arenaL) { e.x = this.arenaL; e.vx = 0; if (e.mode === 1 && e.t >= 42) { e.mode = 3; e.t = 0; this.bossWall(e); } }
    if (e.x + e.w > this.arenaR) { e.x = this.arenaR - e.w; e.vx = 0; if (e.mode === 1 && e.t >= 42) { e.mode = 3; e.t = 0; this.bossWall(e); } }
    void d;
  }
  /** Física propia del jefe de suelo: cae hasta el suelo e ignora cajas y plataformas (solo respeta la arena). */
  private groundBoss(e: Enemy) {
    e.y += e.vy; e.onGround = false;
    if (e.y + e.h >= GR * T) { e.y = GR * T - e.h; e.vy = 0; e.onGround = true; }
  }
  /** Ondas de fuego pegadas al suelo (hay que saltarlas). */
  private groundWaves(e: Enemy) {
    const cx = e.x + e.w / 2, fy = GR * T - 30;
    this.doShake(14); this.audio.sfx("slam"); this.rings.push({ x: cx, y: GR * T, t: 0, r: 320 });
    this.burst(cx, GR * T, 22, "#e8d3a0", 7, "dot", 0.2, 5);
    for (const dir of [-1, 1] as const) this.shots.push({ x: cx + dir * (e.w / 2 + 10), y: fy, vx: dir * 7.5, vy: 0, life: 150, r: 24, hostile: true, kind: "wave" });
  }
  /** Cohetes: aviso en el suelo, caen del cielo y explotan con chispas. */
  private spawnRockets(n: number) {
    const p = this.p, lo = this.arenaL + 70, hi = this.arenaR - 70;
    for (let i = 0; i < n; i++) {
      if (this.pillars.filter((q) => q.kind === "rocket").length >= 8) return;
      for (let tries = 0; tries < 12; tries++) {
        const r = Math.random();
        let x = r < 0.45 ? p.x + p.w / 2 + (Math.random() - 0.5) * 520 : r < 0.8 ? this.cam + 60 + Math.random() * (W - 120) : lo + Math.random() * (hi - lo);
        x = Math.max(lo, Math.min(hi, x));
        if (this.pillars.some((q) => q.kind === "rocket" && Math.abs(q.x - x) < 130)) continue;
        this.pillars.push({ x, phase: "warning", t: 52, max: 52, kind: "rocket" }); break;
      }
    }
  }
  private bossWall(e: Enemy) {
    e.fireT = 0; this.doShake(12); this.audio.sfx("slam"); this.burst(e.x + e.w / 2 + e.dir * 140, e.y + e.h / 2, 20, "#ffd05a", 6, "star", 0.1, 5);
  }
  private aiAliga(e: Enemy) {
    const p = this.p, dx = p.x - e.x;
    if (e.mode === 0) { e.x += e.dir * 2.2; if (Math.abs(e.x - e.homeX) > e.range) e.dir = e.x > e.homeX ? -1 : 1; e.y = e.homeY + Math.sin(e.t * 0.06) * 18; if (Math.abs(dx) < 260 && e.t % 120 < 2) { e.mode = 1; e.aux = 0; e.dir = dx < 0 ? -1 : 1; } }
    else { e.aux++; e.x += e.dir * 4; e.y = e.homeY + Math.sin((e.aux / 70) * Math.PI) * 190; if (e.aux >= 70) { e.mode = 0; e.homeX = e.x; } }
  }
  private aiDiablesa(e: Enemy) {
    const p = this.p, dx = p.x - e.x; e.dir = dx < 0 ? -1 : 1;
    if (e.timer-- <= 0 && Math.abs(dx) < 600) { e.timer = 160; this.bolts.push({ x: p.x + p.w / 2, t: 55, hostile: true }); this.audio.sfx("boss"); }
  }
  /** Ciclo: vuelo -> picado -> tormenta de aire -> rayos. Más rápido a media vida. */
  private aiAligaBoss(e: Enemy) {
    const p = this.p; if (this.bossIntro > 0) { this.bossIntro--; e.y += (2 * T - e.y) * 0.04; return; }
    const fast = e.hp < e.maxHp / 2 ? 1.4 : 1, cx = e.x + e.w / 2, dx = p.x + p.w / 2 - cx;
    e.dir = dx < 0 ? -1 : 1; e.aux++;
    const next = () => { e.mode = (e.mode + 1) % 4; e.aux = 0; };
    if (e.mode === 0) { e.x += Math.sign(dx) * 2.6 * fast; e.y += (1.6 * T + Math.sin(e.t * 0.05) * 30 - e.y) * 0.05; if (e.aux > 150 / fast) next(); }
    else if (e.mode === 1) { e.x += Math.sign(dx) * 4 * fast; e.y += ((e.aux < 60 ? GR * T - e.h : 1.6 * T) - e.y) * 0.06; if (e.aux > 130) next(); }
    else if (e.mode === 2) { // tornados: preparación y dos o tres remolinos que se saltan
      if (e.aux === 1) { this.popup(cx, e.y + 160, "TORNADOS!", "#dfe8ff", true); this.audio.sfx("boss"); }
      e.y += (1.4 * T - e.y) * 0.05;
      if (e.aux === 50 || e.aux === 120 || (fast > 1 && e.aux === 85)) {
        this.twisters.push({ x: cx, vx: e.dir * 4.2 * fast, t: 260, hostile: true }); this.doShake(5);
      }
      if (e.aux > 210) next();
    }
    else { // tormenta eléctrica: oleadas de rayos con huecos seguros
      if (e.aux === 1) { this.popup(cx, e.y + 160, "TEMPESTA ELÈCTRICA!", "#ffe35a", true); this.audio.sfx("boss"); }
      e.y += (1.2 * T - e.y) * 0.05;
      const every = fast > 1 ? 40 : 55;
      if (e.aux >= 45 && e.aux < 260 && (e.aux - 45) % every === 0) {
        const px = p.x + p.w / 2;
        for (let i = -4; i <= 4; i++) this.bolts.push({ x: px + i * 230, t: 50 + (i ? Math.abs(i) * 3 : 0), hostile: true });
      }
      if (e.aux > 320) next();
    }
    e.x = Math.max(this.arenaL, Math.min(this.arenaR - e.w, e.x));
  }

  private aiBoss(e: Enemy, d: number) {
    const p = this.p; if (e.mode === -1) return; // dormido hasta la arena
    if (e.bossVariant === "aliga") { this.aiAligaBoss(e); return; }
    if (e.bossVariant !== "dragon") { this.aiGroundBoss(e, d); return; }
    if (this.bossIntro > 0) { this.bossIntro--; e.y += (2.2 * T - e.y) * 0.04; return; }
    const hpf = e.hp / e.maxHp, phase = hpf > 0.6 ? 1 : hpf > 0.3 ? 2 : 3, cx = e.x + e.w / 2;
    e.dir = p.x + p.w / 2 < cx ? -1 : 1;
    const spd = phase === 1 ? 2.4 : phase === 2 ? 3.2 : 4;
    if (e.mode === 2) { // habilidad especial: pilares de fuego que aparecen y desaparecen por todo el mapa
      e.t++;
      e.y += (2.2 * T + Math.sin(e.t * 0.08) * 18 - e.y) * 0.06; // el drac flota mientras invoca
      const every = phase === 3 ? 13 : 20, per = 1;
      if (e.t < 360 && e.t % every === 0) this.spawnPillars(per);
      if (e.t >= 430) { e.mode = 0; e.timer = 105; e.t = 0; }
      return;
    }
    if (e.mode === 0) { // patrulla alta y respira fuego
      const tx = Math.max(this.arenaL + 220, Math.min(this.arenaR - 220, p.x + p.w / 2 + Math.sin(e.t * 0.02) * 360));
      e.x += Math.max(-spd, Math.min(spd, tx - cx)); e.y += (2.2 * T + Math.sin(e.t * 0.05) * 26 - e.y) * 0.05;
      e.timer--;
      if (e.timer === 40) e.fireT = 40;
      if (e.fireT > 0) {
        e.fireT--;
        if (e.fireT < 24 && e.fireT % 4 === 0) {
          const n = phase === 3 ? 3 : 2;
          for (let i = 0; i < n; i++) this.shots.push({ x: cx + e.dir * 150, y: e.y + 80, vx: e.dir * (5 + Math.random() * 1.5), vy: -1 + i * 1.8, life: 90, r: 17, hostile: true, kind: "flame" });
        }
      }
      if (e.timer === 70 && phase >= 2) { const mx = cx + e.dir * 150, my = e.y + 80, a0 = Math.atan2(p.y + 40 - my, p.x - mx); for (let i = -1; i <= 1; i++) this.shots.push({ x: mx, y: my, vx: Math.cos(a0 + i * 0.25) * 6, vy: Math.sin(a0 + i * 0.25) * 6, life: 160, r: 19, hostile: true, kind: "flame" }); }
      if (e.timer <= 0) {
        e.timer = 150 - phase * 20; e.aux++;
        if (e.bossVariant === "dragon" && phase >= 2 && e.aux % 3 === 0) {
          this.pillars = []; this.spawnPillars(phase === 3 ? 4 : 3);
          e.mode = 2; e.t = 0; e.fireT = 0;
          this.popup(cx, e.y + 170, "¡CUIDADO CON LOS PILARES!", "#ffb34d", true);
          this.audio.sfx("boss");
        } else if (phase >= 2 && e.aux % 2 === 0) { e.mode = 1; e.t = 0; e.timer = 0; }
      }
      if (phase >= 2 && this.t % 600 === 0 && this.enemies.filter((o) => o.kind === "dev" && o.state === "alive").length < 3) {
        const side = Math.random() < 0.5 ? this.arenaL + 80 : this.arenaR - 120; this.addEnemy({ kind: "dev", x: side, y: GR * T, edge: false }); this.burst(side + 20, GR * T - 40, 14, "#ff7b2c", 4, "ember");
      }
    } else if (e.mode === 1) { // pica en picado
      e.t++;
      if (e.t < 40) { e.x += Math.max(-4, Math.min(4, p.x - cx)); e.y -= 1.2; e.fireT = 0; }
      else if (e.t < 70) { e.y += 9 + phase; }
      else if (e.t < 110) { if (e.t === 70) { this.doShake(10); this.audio.sfx("slam"); this.burst(cx, e.y + e.h, 20, "#e8d3a0", 6); } }
      else { e.y -= 5; if (e.y <= 2.2 * T) { e.mode = 0; e.timer = 90; } }
    }
    e.x = Math.max(this.arenaL, Math.min(this.arenaR - e.w, e.x));
    void d;
  }

  /** Aparece un pilar de fuego en un punto aleatorio de la arena (con aviso previo). */
  private spawnPillars(n: number) {
    const p = this.p, lo = this.arenaL + 70, hi = this.arenaR - 70;
    for (let i = 0; i < n; i++) {
      if (this.pillars.length >= 10) return;
      for (let tries = 0; tries < 12; tries++) {
        const r = Math.random();
        // unos caen sobre/cerca del jugador para quemarlo, otros por la pantalla visible y otros por toda la arena
        let x = r < 0.4 ? p.x + p.w / 2 + (Math.random() - 0.5) * 460 : r < 0.75 ? this.cam + 60 + Math.random() * (W - 120) : lo + Math.random() * (hi - lo);
        x = Math.max(lo, Math.min(hi, x));
        if (this.pillars.some((q) => Math.abs(q.x - x) < 150)) continue; // deja siempre hueco para pasar entre pilares
        this.pillars.push({ x, phase: "warning", t: 42, max: 42 }); break;
      }
    }
  }
  private updatePillars() {
    const floorY = GR * T;
    for (const pillar of this.pillars) {
      pillar.t--;
      if (pillar.kind === "rocket") {
        if (pillar.phase === "warning" && pillar.t <= 0) {
          pillar.phase = "active"; pillar.t = 22; pillar.max = 22;
          const cols = ["#ffd05a", "#ff6b4a", "#7ad6ff", "#9dff7a", "#ff9aef"];
          this.burst(pillar.x, floorY - 24, 26, cols[Math.floor(Math.random() * cols.length)], 7, "star", 0.08, 5);
          this.burst(pillar.x, floorY - 14, 12, "#ff9a32", 5, "ember", 0.02, 6);
          for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.12 + 0.76 * (k / 6)); this.shots.push({ x: pillar.x, y: floorY - 30, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, life: 55, r: 10, hostile: true, kind: "spark" }); }
          this.audio.sfx("fire"); this.doShake(4);
        } else if (pillar.phase === "active" && pillar.t > 8) {
          const p = this.p;
          if (p.invuln <= 0 && p.dead <= 0 && Math.hypot(p.x + p.w / 2 - pillar.x, p.y + p.h / 2 - (floorY - 30)) < 82) this.hurt(pillar.x);
        }
        continue;
      }
      if (pillar.phase === "warning" && pillar.t <= 0) {
        pillar.phase = "active"; pillar.t = 84; pillar.max = 84;
        this.burst(pillar.x, floorY - 12, 18, "#ff9a32", 5, "ember", -0.02, 6);
        if (Math.abs(pillar.x - (this.cam + W / 2)) < W) this.audio.sfx("slam");
        this.doShake(3);
      } else if (pillar.phase === "active") {
        const p = this.p, age = pillar.max - pillar.t; // el pilar nace rápido y se apaga al final
        if (age > 8 && pillar.t > 8 && p.x + p.w > pillar.x - 34 && p.x < pillar.x + 34 && p.y + p.h > floorY - 260 && p.y < floorY) {
          if (p.invuln <= 0 && p.dead <= 0) this.hurt(pillar.x);
        }
      }
    }
    this.pillars = this.pillars.filter((pillar) => pillar.t > 0);
  }

  private updateArena() {
    const L = this.level, p = this.p; if (!L.arenaX || !this.boss || this.boss.state !== "alive") return;
    if (!this.arenaLocked && p.x > L.arenaX + 2 * T) {
      this.arenaLocked = true; this.bossIntro = 150; this.boss.mode = 0; this.boss.timer = 120; this.boss.y = -300; this.boss.vy = 0; this.boss.air = true; this.audio.sfx("boss"); this.doShake(12);
      this.spawn = { x: L.arenaX + 3 * T, y: GR * T - PH }; this.banner = 160; this.say(BOSS_INTRO[this.boss.bossVariant], 200);
    }
  }
  private fireworks() {
    const p = this.p; const cols = ["#ffd23c", "#ff5a4f", "#7ad6ff", "#9dff7a", "#ff9aef"];
    const x = p.x + (Math.random() - 0.5) * 500, y = p.y - 120 - Math.random() * 200, c = cols[Math.floor(Math.random() * cols.length)];
    this.burst(x, y, 26, c, 6, "star", 0.06, 4); this.audio.sfx("coin");
  }

  private finishLevel() {
    this.ended = true; const t = this.t / 60, L = this.level;
    const gl = Object.keys(this.grallas).filter((k) => this.grallas[k]);
    const stars = 1 + (this.noteCount / Math.max(1, this.totalNotes) >= 0.7 ? 1 : 0) + (gl.length >= 4 ? 1 : 0);
    const bonus = Math.max(0, Math.round((L.par - t) * 20)) + this.p.hp * 200 + Math.max(0, this.lives) * 300;
    this.score += bonus;
    this.onEvent({ type: "complete", result: { levelIndex: this.levelIndex, score: this.score, notes: this.noteCount, totalNotes: this.totalNotes, kills: this.kills, time: t, par: L.par, grallas: gl, stars, deaths: this.deaths, hearts: this.p.hp, bonus } });
  }
}
