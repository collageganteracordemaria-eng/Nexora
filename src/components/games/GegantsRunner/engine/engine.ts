import { CONFIG, type GigantDef, type RecorregutDef } from "../data/data";

export interface HudState {
  puntuacio: number;
  monedes: number;
  vides: number;
  videsMax: number;
  velocitat: number;
  distancia: number;
}

export interface RunnerResult {
  puntuacio: number;
  distancia: number;
  monedes: number;
  temps: number;
  nouRecord: boolean;
}

export interface EngineOptions {
  gigant: GigantDef;
  recorregut: RecorregutDef;
  onHud: (h: HudState) => void;
  onGameOver: (r: RunnerResult) => void;
}

type ObsKind = "barrera" | "pal" | "carrossa";

interface Obstacle {
  kind: ObsKind;
  lane: number;
  d: number;
  len: number;
  color: string;
  dead: boolean;
}

interface Coin {
  lane: number;
  d: number;
  taken: boolean;
}

interface Pt {
  x: number;
  y: number;
  s: number;
}

const CARROSSA_COLORS = ["#e74c3c", "#3498db", "#f39c12", "#9b59b6", "#1abc9c"];

const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  const r = Math.round(((n >> 16) & 255) * (1 - p) + t * p);
  const g = Math.round(((n >> 8) & 255) * (1 - p) + t * p);
  const b = Math.round((n & 255) * (1 - p) + t * p);
  return `rgb(${r},${g},${b})`;
}

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ---------- Rècords (localStorage) ---------- */

const KEY = (id: string) => `gegants-runner:record:${id}`;

export function getRecord(id: string): number {
  try {
    return Number(window.localStorage.getItem(KEY(id))) || 0;
  } catch {
    return 0;
  }
}

export function saveRecord(id: string, valor: number) {
  try {
    window.localStorage.setItem(KEY(id), String(valor));
  } catch {
    /* sense localStorage: ignorem */
  }
}

/* ---------- Dibuix dels gegants (també s'usa a la pantalla de selecció) ---------- */

export function drawGigant(
  ctx: CanvasRenderingContext2D,
  def: GigantDef,
  x: number,
  y: number,
  h: number,
  t: number,
  slide = false
) {
  ctx.save();
  ctx.translate(x, y);
  if (slide) ctx.scale(1.2, 0.5);
  const w = h * 0.5;
  const run = Math.sin(t * 14);

  // peus
  ctx.fillStyle = "#2c2c2c";
  ctx.beginPath();
  ctx.ellipse(-w * 0.18 + run * w * 0.08, -h * 0.03, w * 0.14, h * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.18 - run * w * 0.08, -h * 0.03, w * 0.14, h * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  // ales (drac i àliga)
  if (def.id === "drac" || def.id === "aliga") {
    const flap = Math.sin(t * 14) * h * 0.06;
    ctx.fillStyle = def.id === "drac" ? "#1e8449" : "#4e342e";
    ctx.beginPath();
    ctx.moveTo(-w * 0.2, -h * 0.55);
    ctx.lineTo(-w * 1.0, -h * 0.85 + flap);
    ctx.lineTo(-w * 0.7, -h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.2, -h * 0.55);
    ctx.lineTo(w * 1.0, -h * 0.85 + flap);
    ctx.lineTo(w * 0.7, -h * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  // cos (faldilla)
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.06);
  ctx.lineTo(w * 0.5, -h * 0.06);
  ctx.lineTo(w * 0.28, -h * 0.62);
  ctx.lineTo(-w * 0.28, -h * 0.62);
  ctx.closePath();
  ctx.fill();

  // cinturó
  ctx.fillStyle = def.color2;
  ctx.fillRect(-w * 0.34, -h * 0.4, w * 0.68, h * 0.05);

  // braços
  ctx.strokeStyle = def.color;
  ctx.lineWidth = h * 0.07;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -h * 0.58);
  ctx.lineTo(-w * 0.5, -h * 0.42 + run * h * 0.05);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.28, -h * 0.58);
  ctx.lineTo(w * 0.5, -h * 0.42 - run * h * 0.05);
  ctx.stroke();

  // cap
  const hy = -h * 0.78;
  const hr = h * 0.17;
  ctx.fillStyle = def.id === "drac" ? "#2ecc71" : def.id === "aliga" ? "#d7ccc8" : "#f5cba7";
  ctx.beginPath();
  ctx.arc(0, hy, hr, 0, Math.PI * 2);
  ctx.fill();

  switch (def.id) {
    case "gegant": {
      ctx.fillStyle = def.color2;
      ctx.beginPath();
      ctx.moveTo(-hr, hy - hr * 0.6);
      ctx.lineTo(-hr * 0.6, hy - hr * 1.5);
      ctx.lineTo(-hr * 0.2, hy - hr * 0.8);
      ctx.lineTo(0, hy - hr * 1.6);
      ctx.lineTo(hr * 0.2, hy - hr * 0.8);
      ctx.lineTo(hr * 0.6, hy - hr * 1.5);
      ctx.lineTo(hr, hy - hr * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#4e342e";
      ctx.lineWidth = h * 0.02;
      ctx.beginPath();
      ctx.moveTo(-hr * 0.6, hy + hr * 0.4);
      ctx.quadraticCurveTo(0, hy + hr * 0.15, hr * 0.6, hy + hr * 0.4);
      ctx.stroke();
      break;
    }
    case "geganta": {
      ctx.fillStyle = "#4e342e";
      ctx.beginPath();
      ctx.arc(0, hy - hr * 1.05, hr * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, hy - hr * 0.3, hr, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#e74c3c";
      ctx.beginPath();
      ctx.arc(hr * 0.75, hy - hr * 0.7, hr * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "drac": {
      ctx.fillStyle = "#f1c40f";
      ctx.beginPath();
      ctx.moveTo(-hr * 0.7, hy - hr * 0.7);
      ctx.lineTo(-hr * 0.5, hy - hr * 1.7);
      ctx.lineTo(-hr * 0.1, hy - hr * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hr * 0.7, hy - hr * 0.7);
      ctx.lineTo(hr * 0.5, hy - hr * 1.7);
      ctx.lineTo(hr * 0.1, hy - hr * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#27ae60";
      ctx.beginPath();
      ctx.ellipse(0, hy + hr * 0.45, hr * 0.65, hr * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(-hr * 0.3, hy + hr * 0.6, hr * 0.15, hr * 0.2);
      ctx.fillRect(hr * 0.15, hy + hr * 0.6, hr * 0.15, hr * 0.2);
      break;
    }
    case "aliga": {
      ctx.fillStyle = "#6e4b2a";
      ctx.beginPath();
      ctx.arc(0, hy - hr * 0.2, hr, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      ctx.fillStyle = def.color2;
      ctx.beginPath();
      ctx.moveTo(-hr * 0.3, hy + hr * 0.1);
      ctx.lineTo(hr * 0.3, hy + hr * 0.1);
      ctx.lineTo(0, hy + hr * 0.9);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }

  // ulls
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-hr * 0.35, hy - hr * 0.05, hr * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hr * 0.35, hy - hr * 0.05, hr * 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ---------- Motor ---------- */

export class RunnerEngine {
  private ctx: CanvasRenderingContext2D;
  private W = 0;
  private H = 0;

  private obstacles: Obstacle[] = [];
  private coins: Coin[] = [];

  private laneTarget = 0;
  private laneX = 0;
  private y = 0;
  private vy = 0;
  private sliding = 0;

  private speed = 0;
  private distance = 0;
  private time = 0;
  private nextRowAt = 12;
  private monedes = 0;
  private lives: number;
  private invuln = 0;
  private shake = 0;

  private over = false;
  private finished = false;
  private deadTimer = 0;
  private paused = false;
  private destroyed = false;
  private hudAcc = 0;
  private raf = 0;
  private last = 0;

  constructor(private canvas: HTMLCanvasElement, private opts: EngineOptions) {
    const c = canvas.getContext("2d");
    if (!c) throw new Error("Canvas 2D no disponible");
    this.ctx = c;
    this.lives = opts.gigant.vidas;
    this.speed = opts.recorregut.velocitatBase * opts.gigant.velocitat;
    this.resize();
  }

  /* --- API pública --- */

  start() {
    this.last = performance.now();
    this.opts.onHud(this.hud());
    const loop = (t: number) => {
      if (this.destroyed) return;
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      if (!this.paused) this.update(dt);
      this.render();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    this.last = performance.now();
  }

  isPaused() {
    return this.paused;
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width;
    this.H = r.height;
    this.canvas.width = Math.max(1, Math.floor(r.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(r.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  moveLeft() {
    if (!this.over && !this.paused) this.laneTarget = Math.max(-1, this.laneTarget - 1);
  }

  moveRight() {
    if (!this.over && !this.paused) this.laneTarget = Math.min(1, this.laneTarget + 1);
  }

  jump() {
    if (this.over || this.paused) return;
    if (this.y <= 0) {
      this.vy = CONFIG.salt;
      this.y = 0.001;
      this.sliding = 0;
    }
  }

  slide() {
    if (this.over || this.paused) return;
    if (this.y <= 0) this.sliding = CONFIG.duradaSlide;
    else this.vy = -CONFIG.caiguda;
  }

  /* --- Estat --- */

  private score() {
    return (
      Math.floor(this.distance * 0.5 * this.opts.gigant.multiplicador) + this.monedes * 10
    );
  }

  private hud(): HudState {
    return {
      puntuacio: this.score(),
      monedes: this.monedes,
      vides: Math.max(0, this.lives),
      videsMax: this.opts.gigant.vidas,
      velocitat: Math.round(this.speed * 4),
      distancia: Math.floor(this.distance),
    };
  }

  private finish() {
    const id = this.opts.recorregut.id;
    const puntuacio = this.score();
    const nouRecord = puntuacio > getRecord(id);
    if (nouRecord) saveRecord(id, puntuacio);
    this.opts.onGameOver({
      puntuacio,
      distancia: Math.floor(this.distance),
      monedes: this.monedes,
      temps: Math.floor(this.time),
      nouRecord,
    });
  }

  /* --- Actualització --- */

  private update(dt: number) {
    if (this.over) {
      this.deadTimer -= dt;
      this.shake = Math.max(0, this.shake - dt);
      if (this.deadTimer <= 0 && !this.finished) {
        this.finished = true;
        this.finish();
      }
      return;
    }

    const { gigant, recorregut: r } = this.opts;
    this.time += dt;
    this.speed =
      Math.min(r.velocitatMax, r.velocitatBase + r.acceleracio * this.time) * gigant.velocitat;
    const adv = this.speed * dt;
    this.distance += adv;

    this.laneX += (this.laneTarget - this.laneX) * Math.min(1, dt * 12 * gigant.agilitat);

    if (this.y > 0 || this.vy > 0) {
      this.vy -= CONFIG.gravetat * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
      }
    }
    if (this.sliding > 0) this.sliding -= dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.shake > 0) this.shake -= dt;

    for (const o of this.obstacles) o.d -= adv;
    for (const c of this.coins) c.d -= adv;

    while (this.distance >= this.nextRowAt) this.spawnRow();

    this.collisions();

    this.obstacles = this.obstacles.filter((o) => !o.dead && o.d + o.len > -4);
    this.coins = this.coins.filter((c) => !c.taken && c.d > -4);

    this.hudAcc += dt;
    if (this.hudAcc >= 0.1) {
      this.hudAcc = 0;
      this.opts.onHud(this.hud());
    }
  }

  private spawnRow() {
    const r = this.opts.recorregut;
    const d0 = CONFIG.profunditat - (this.distance - this.nextRowAt);
    const gap = Math.max(9, (this.speed * (0.6 + Math.random() * 0.5)) / r.densitat);

    const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
    const roll = Math.random();
    const n = roll < 0.55 ? 1 : roll < 0.9 ? 2 : 3;

    const kinds: ObsKind[] = [];
    for (let i = 0; i < n; i++) {
      const k = Math.random();
      kinds.push(k < 0.34 ? "carrossa" : k < 0.68 ? "barrera" : "pal");
    }
    if (n === 3 && kinds.every((k): boolean => k === "carrossa")) kinds[0] = "barrera";

    const blocked: number[] = [];
    for (let i = 0; i < n; i++) {
      const kind = kinds[i];
      const len = kind === "carrossa" ? 3.2 : kind === "barrera" ? 0.7 : 0.5;
      this.obstacles.push({
        kind,
        lane: lanes[i],
        d: d0,
        len,
        color: CARROSSA_COLORS[Math.floor(Math.random() * CARROSSA_COLORS.length)],
        dead: false,
      });
      blocked.push(lanes[i]);
    }

    // línia de caramels en un carril lliure, entre aquesta fila i la següent
    const free = [-1, 0, 1].filter((l) => !blocked.includes(l));
    if (free.length && Math.random() < 0.8) {
      const lane = free[Math.floor(Math.random() * free.length)];
      const count = gap >= 13 ? 5 : 3;
      const start = d0 + gap / 2 - ((count - 1) * 1.5) / 2;
      for (let i = 0; i < count; i++) {
        this.coins.push({ lane, d: start + i * 1.5, taken: false });
      }
    }

    this.nextRowAt += gap;
  }

  private collisions() {
    for (const o of this.obstacles) {
      if (o.dead || Math.abs(o.lane - this.laneX) > 0.55) continue;
      if (!(o.d < 0.5 && o.d + o.len > -0.4)) continue;

      let hit = false;
      if (o.kind === "barrera") hit = this.y < 0.75;
      else if (o.kind === "pal") hit = this.sliding <= 0 && this.y < 1.25;
      else hit = this.y < 2.6;

      if (hit && this.invuln <= 0) {
        this.lives--;
        this.invuln = CONFIG.vidaInvulnerable;
        this.shake = 0.35;
        o.dead = true;
        if (this.lives <= 0) {
          this.over = true;
          this.deadTimer = 0.9;
          this.opts.onHud(this.hud());
        }
      }
    }

    for (const c of this.coins) {
      if (c.taken || Math.abs(c.lane - this.laneX) > 0.6) continue;
      if (c.d < 0.7 && c.d > -0.7 && this.y < 1.1) {
        c.taken = true;
        this.monedes++;
      }
    }
  }

  /* --- Projecció i dibuix --- */

  private unit() {
    return this.H * CONFIG.unitat;
  }

  private proj(x: number, d: number, h = 0): Pt {
    const s = CONFIG.focal / (CONFIG.focal + d);
    const hor = this.H * CONFIG.horitzo;
    const gr = this.H * CONFIG.terra;
    const camX = this.laneX * 0.3;
    return {
      x: this.W / 2 + (x - camX) * this.W * CONFIG.espaiCarril * s,
      y: hor + (gr - hor) * s - h * this.unit() * s,
      s,
    };
  }

  private poly(pts: Pt[], color: string) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fill();
  }

  private quad(xa: number, xb: number, d0: number, d1: number, color: string) {
    this.poly(
      [this.proj(xa, d0), this.proj(xb, d0), this.proj(xb, d1), this.proj(xa, d1)],
      color
    );
  }

  private box(
    x0: number,
    x1: number,
    d0: number,
    d1: number,
    h: number,
    col: string,
    hb = 0
  ) {
    if (d1 < -3) return { x: 0, y: 0, w: 0, h: 0 };
    const dn = Math.max(d0, -3);
    const df = Math.max(d1, dn + 0.01);
    const camX = this.laneX * 0.3;
    const nbl = this.proj(x0, dn, hb);
    const nbr = this.proj(x1, dn, hb);
    const ntl = this.proj(x0, dn, h);
    const ntr = this.proj(x1, dn, h);
    const fbl = this.proj(x0, df, hb);
    const fbr = this.proj(x1, df, hb);
    const ftl = this.proj(x0, df, h);
    const ftr = this.proj(x1, df, h);

    if ((x0 + x1) / 2 < camX) this.poly([nbr, fbr, ftr, ntr], shade(col, -0.25));
    else this.poly([nbl, fbl, ftl, ntl], shade(col, -0.25));

    const camH = (CONFIG.terra - CONFIG.horitzo) / CONFIG.unitat;
    if (h < camH) this.poly([ntl, ntr, ftr, ftl], shade(col, 0.22));

    this.poly([nbl, nbr, ntr, ntl], col);
    return { x: ntl.x, y: ntl.y, w: ntr.x - ntl.x, h: nbl.y - ntl.y };
  }

  private render() {
    const ctx = this.ctx;
    const { W, H } = this;
    const r = this.opts.recorregut;
    const hor = H * CONFIG.horitzo;

    ctx.save();
    if (this.shake > 0) {
      const m = this.shake * 30;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }

    // cel
    const g = ctx.createLinearGradient(0, 0, 0, hor);
    g.addColorStop(0, r.cel1);
    g.addColorStop(1, r.cel2);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, W + 40, hor + 20);

    if (r.nit) {
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 40; i++) {
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 2 + i));
        ctx.fillRect(hash(i) * W, hash(i + 100) * hor * 0.9, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "rgba(255,240,180,0.9)";
      ctx.beginPath();
      ctx.arc(W * 0.78, hor * 0.55, hor * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }

    if (r.mar) {
      ctx.fillStyle = "#2e86c1";
      ctx.fillRect(-20, hor - H * 0.05, W + 40, H * 0.05);
    }

    // terra i carretera
    ctx.fillStyle = r.terra;
    ctx.fillRect(-20, hor, W + 40, H - hor + 20);
    this.quad(-1.95, -1.5, -4, 5000, shade(r.terra, -0.18));
    this.quad(1.5, 1.95, -4, 5000, shade(r.terra, -0.18));
    this.quad(-1.5, 1.5, -4, 5000, r.carretera);

    const off = this.distance % 8;
    for (let k = 0; k < 14; k++) {
      const d0 = k * 8 - off;
      if (d0 + 4 > -4) this.quad(-1.5, 1.5, Math.max(d0, -4), d0 + 4, shade(r.carretera, 0.06));
    }
    const off2 = this.distance % 4;
    for (let k = 0; k < 28; k++) {
      const d0 = k * 4 - off2;
      if (d0 + 2 <= -4) continue;
      const a = Math.max(d0, -4);
      this.quad(-0.52, -0.48, a, d0 + 2, "rgba(255,255,255,0.55)");
      this.quad(0.48, 0.52, a, d0 + 2, "rgba(255,255,255,0.55)");
    }

    // edificis laterals (de lluny a prop)
    const base = Math.floor(this.distance / 7);
    for (let i = 15; i >= 0; i--) {
      const k = base + i;
      const d = k * 7 - this.distance;
      if (d + 6 < -3) continue;
      for (const side of [-1, 1]) {
        const hs = hash(k * 2 + (side > 0 ? 1 : 0));
        const bh = 2.5 + hs * 7;
        const x0 = side < 0 ? -6.2 - hs * 1.2 : 2.3;
        const x1 = side < 0 ? -2.3 : 6.2 + hs * 1.2;
        const col = r.edificis[Math.floor(hs * r.edificis.length) % r.edificis.length];
        const f = this.box(x0, x1, d, d + 6, bh, col);
        if (f.w > 6) {
          ctx.fillStyle = r.nit ? "rgba(255,220,120,0.85)" : "rgba(30,40,60,0.55)";
          for (let wy = 0; wy < 3; wy++) {
            for (let wx = 0; wx < 2; wx++) {
              if (hash(k * 7 + wy * 3 + wx + side) > 0.35) {
                ctx.fillRect(
                  f.x + f.w * (0.15 + wx * 0.45),
                  f.y + f.h * (0.12 + wy * 0.18),
                  f.w * 0.28,
                  f.h * 0.1
                );
              }
            }
          }
        }
      }
    }

    // entitats ordenades de lluny a prop
    const ents: { d: number; draw: () => void }[] = [];
    for (const o of this.obstacles) ents.push({ d: o.d, draw: () => this.drawObstacle(o) });
    for (const c of this.coins) ents.push({ d: c.d, draw: () => this.drawCoin(c) });
    ents.push({ d: 0, draw: () => this.drawPlayer() });
    ents.sort((a, b) => b.d - a.d);
    for (const e of ents) e.draw();

    // boira a l'horitzó (amaga l'aparició dels objectes llunyans)
    const hz = H * 0.14;
    const gh = ctx.createLinearGradient(0, hor - hz, 0, hor + hz);
    gh.addColorStop(0, rgba(r.cel2, 0));
    gh.addColorStop(0.5, rgba(r.cel2, 0.9));
    gh.addColorStop(1, rgba(r.cel2, 0));
    ctx.fillStyle = gh;
    ctx.fillRect(-20, hor - hz, W + 40, hz * 2);

    ctx.restore();
  }

  private drawObstacle(o: Obstacle) {
    const ctx = this.ctx;
    const x0 = o.lane - 0.42;
    const x1 = o.lane + 0.42;

    if (o.kind === "carrossa") {
      const p = this.box(x0, x1, o.d, o.d + o.len, 2.3, o.color);
      ctx.fillStyle = "rgba(20,20,40,0.75)";
      ctx.fillRect(p.x + p.w * 0.12, p.y + p.h * 0.15, p.w * 0.34, p.h * 0.28);
      ctx.fillRect(p.x + p.w * 0.54, p.y + p.h * 0.15, p.w * 0.34, p.h * 0.28);
      ctx.fillStyle = "#f1c40f";
      ctx.fillRect(p.x, p.y + p.h * 0.62, p.w, p.h * 0.08);
      ctx.fillStyle = "#fff7b0";
      ctx.beginPath();
      ctx.arc(p.x + p.w * 0.18, p.y + p.h * 0.86, Math.max(1, p.w * 0.06), 0, Math.PI * 2);
      ctx.arc(p.x + p.w * 0.82, p.y + p.h * 0.86, Math.max(1, p.w * 0.06), 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === "barrera") {
      const p = this.box(o.lane - 0.4, o.lane + 0.4, o.d, o.d + o.len, 0.75, "#e74c3c");
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (let i = 0; i < 3; i++) ctx.fillRect(p.x + p.w * (0.1 + i * 0.32), p.y, p.w * 0.14, p.h);
    } else {
      this.box(o.lane - 0.46, o.lane - 0.38, o.d, o.d + o.len, 1.5, "#7f8c8d");
      this.box(o.lane + 0.38, o.lane + 0.46, o.d, o.d + o.len, 1.5, "#7f8c8d");
      const p = this.box(o.lane - 0.4, o.lane + 0.4, o.d + 0.2, o.d + 0.3, 1.45, "#f1c40f", 0.9);
      ctx.fillStyle = "#c0392b"; // senyera
      for (let i = 0; i < 4; i++) ctx.fillRect(p.x, p.y + p.h * (i * 0.25 + 0.05), p.w, p.h * 0.1);
    }
  }

  private drawCoin(c: Coin) {
    const ctx = this.ctx;
    const p = this.proj(c.lane, c.d, 0.8);
    const rad = 0.2 * this.unit() * p.s;
    const sq = Math.abs(Math.cos(this.time * 5 + c.d * 0.7)) * 0.7 + 0.3;
    ctx.fillStyle = "#f1c40f";
    ctx.strokeStyle = "#b7950b";
    ctx.lineWidth = Math.max(1, rad * 0.2);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rad * sq, rad, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.ellipse(p.x - rad * sq * 0.3, p.y - rad * 0.3, rad * sq * 0.2, rad * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawPlayer() {
    const ctx = this.ctx;
    const g = this.proj(this.laneX, 0, 0);
    const hpx = CONFIG.alturaJugador * this.unit();

    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(g.x, g.y, (hpx * 0.28) / (1 + this.y * 0.4), hpx * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!this.over && this.invuln > 0 && Math.floor(this.time * 16) % 2 === 0) return;

    drawGigant(
      ctx,
      this.opts.gigant,
      g.x,
      g.y - this.y * this.unit(),
      hpx,
      this.y > 0 ? 0 : this.time,
      this.sliding > 0
    );
  }
}