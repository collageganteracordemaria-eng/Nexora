import { BOSS_NAME, GR, H, ROWS, T, W, B, Q, U } from "../data/levels";
import { PLAYER_ANCHOR, type ThemeId } from "../data/sprites";
import type { Enemy, GameEngine } from "./engine";

const TINT: Record<ThemeId, [number, number, number]> = {
  day: [1, 1, 1], sunset: [1, 0.76, 0.62], night: [0.42, 0.48, 0.82], fire: [0.9, 0.48, 0.42],
  dawn: [1, 0.86, 0.84], ember: [1, 0.66, 0.52], snow: [0.8, 0.9, 1], cave: [0.72, 0.4, 0.55], royal: [0.55, 0.42, 0.85], cim: [0.55, 0.42, 0.85],
};
/** Velo de color sobre cielo y casas cuando el nivel aún usa imágenes del tema de respaldo (así cada nivel se ve distinto). */
const WASH: Partial<Record<ThemeId, string>> = { dawn: "rgb(255,208,220)", ember: "rgb(255,172,122)", snow: "rgb(192,216,255)", cave: "rgb(196,112,150)", royal: "rgb(152,122,214)" };
const tint = (th: ThemeId, hex: string) => {
  const [r, g, b] = TINT[th], n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round(((n >> 16) & 255) * r)},${Math.round(((n >> 8) & 255) * g)},${Math.round((n & 255) * b)})`;
};
const D = (im: HTMLImageElement) => [im.naturalWidth / 2, im.naturalHeight / 2] as const;
const tintCache = new Map<HTMLImageElement, HTMLCanvasElement>();
/** Versión del sprite con otro tono (la maga). Si el navegador no soporta ctx.filter, devuelve el original. */
function hueShift(im: HTMLImageElement, filter: string): CanvasImageSource {
  let c = tintCache.get(im);
  if (!c) {
    c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d")!;
    if ("filter" in g) { g.filter = filter; }
    g.drawImage(im, 0, 0); tintCache.set(im, c);
  }
  return c;
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color = "#fff", align: CanvasTextAlign = "left", font = "Cinzel") {
  ctx.font = `700 ${size}px ${font}, "Cinzel", Georgia, serif`; ctx.textAlign = align; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, size / 6); ctx.strokeStyle = "rgba(10,6,4,.9)"; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
}

function aligaPlayer(e: GameEngine): { name: string; flip: boolean } {
  const p = e.p, s = p.face > 0 ? "r" : "l", left = p.face < 0, n = 1 + (Math.floor(e.t / 8) % 2);
  if (p.special > 0) return { name: `${p.specialT < 24 ? "prepaRayo" : "prepaTornado"}-${s}`, flip: false };
  if (!p.onGround && !p.win) return { name: p.pounding || p.vy > 8 ? `vol-picado-${s}` : `vol-${s}${n}`, flip: false };
  if (Math.abs(p.vx) > 3) return { name: `run-${s}${1 + (Math.floor(p.anim * 0.5) % 2)}`, flip: false };
  if (Math.abs(p.vx) > 0.6) return { name: Math.floor(e.t / 9) % 2 ? "r" : "idle", flip: left };
  return { name: "idle", flip: left };
}
function aligaEnemy(en: Enemy): string {
  const s = en.dir > 0 ? "r" : "l";
  if (en.kind === "boss" && en.mode === 2) return `prepaTornado-${s}`;
  if (en.kind === "boss" && en.mode === 3) return `prepaRayo-${s}`;
  if (en.mode === 1 && (en.kind === "boss" ? en.aux < 60 : en.aux < 38)) return `vol-picado-${s}`;
  return `vol-${s}${1 + (Math.floor(en.t / 10) % 2)}`;
}

export function drawScene(e: GameEngine) {
  const ctx = e.ctx, th = e.level.theme;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, e.canvas.width, e.canvas.height);
  const sx = e.shake ? (Math.random() - 0.5) * e.shake * 1.6 : 0, sy = e.shake ? (Math.random() - 0.5) * e.shake * 1.6 : 0;
  ctx.setTransform(e.scale, 0, 0, e.scale, e.ox + sx * e.scale, e.oy + sy * e.scale);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, W + 40, H + 40); ctx.clip();
  const cam = Math.round(e.cam);
  backdrop(e, cam, th);
  abyss(e, cam, th);
  tiles(e, cam);
  decor(e, cam, th);
  collectibles(e, cam);
  drawPillars(e, cam);
  for (const en of e.enemies) drawEnemy(e, en, cam);
  drawPlayer(e, cam);
  shots(e, cam);
  effects(e, cam);
  atmosphere(e, th);
  ctx.restore();
  hud(e);
}

// ------------------------------------------------------------------ fondo
function backdrop(e: GameEngine, cam: number, th: ThemeId) {
  const ctx = e.ctx, A = e.assets.level;
  const sky = A.sky; const off = cam * 0.05 + e.t * 0.12; const k = Math.floor(off / W);
  for (let j = 0; j < 2; j++) {
    const x = j * W - (off % W), flip = (k + j) % 2 !== 0;
    ctx.save(); if (flip) { ctx.translate(x + W, 0); ctx.scale(-1, 1); ctx.drawImage(sky, 0, 0, W, H); } else ctx.drawImage(sky, x, 0, W, H); ctx.restore();
  }
  if (th === "night" || th === "royal") {
    for (let i = 0; i < 70; i++) { const x = ((i * 937) % W) - ((cam * 0.02) % W), y = (i * 353) % 330, a = 0.4 + 0.6 * Math.abs(Math.sin(e.t * 0.03 + i)); ctx.fillStyle = `rgba(255,255,230,${a * 0.8})`; ctx.fillRect(((x % W) + W) % W, y, 2, 2); }
    const g = ctx.createRadialGradient(1000, 110, 8, 1000, 110, 150); g.addColorStop(0, "rgba(255,255,235,1)"); g.addColorStop(0.18, "rgba(240,244,255,.9)"); g.addColorStop(0.2, "rgba(150,170,255,.35)"); g.addColorStop(1, "rgba(80,100,200,0)");
    ctx.fillStyle = g; ctx.fillRect(820, 0, 360, 300);
  } else if (th === "sunset" || th === "dawn") {
    const g = ctx.createRadialGradient(340, 470, 10, 340, 470, 340); g.addColorStop(0, "rgba(255,240,170,.95)"); g.addColorStop(0.25, "rgba(255,170,80,.55)"); g.addColorStop(1, "rgba(255,100,60,0)");
    ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(0, 130, 700, 460); ctx.globalCompositeOperation = "source-over";
  } else if (th === "fire" || th === "ember" || th === "cave") {
    const g = ctx.createLinearGradient(0, H * 0.4, 0, GR * T); g.addColorStop(0, "rgba(255,90,20,0)"); g.addColorStop(1, "rgba(255,110,30,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GR * T);
  }
  // edificios en dos capas
  const e1 = A.edif1, e2 = A.edif2;
  layer(ctx, e1, e2, cam * 0.17, 0.62, 0.5, GR * T + 6);
  layer(ctx, e1, e2, cam * 0.42, 1, 1, GR * T + 8);
  const wash = WASH[th];
  if (wash && e.assets.fallbackUsed) { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = wash; ctx.fillRect(0, 0, W, GR * T + 8); ctx.globalCompositeOperation = "source-over"; }
}
function layer(ctx: CanvasRenderingContext2D, a: HTMLImageElement, b: HTMLImageElement, off: number, s: number, alpha: number, bottom: number) {
  const [wa, ha] = D(a), [wb, hb] = D(b), pa = wa * s, pb = wb * s, period = pa + pb;
  let x = -(off % period) - (alpha < 1 ? 200 : 0); ctx.globalAlpha = alpha;
  while (x < W) { ctx.drawImage(a, x, bottom - ha * s, pa, ha * s); x += pa; if (x >= W) break; ctx.drawImage(b, x, bottom - hb * s, pb, hb * s); x += pb; }
  ctx.globalAlpha = 1;
}
function abyss(e: GameEngine, cam: number, th: ThemeId) {
  const ctx = e.ctx, y0 = GR * T;
  const g = ctx.createLinearGradient(0, y0, 0, H);
  if (th === "fire" || th === "cave") { g.addColorStop(0, "#2a0605"); g.addColorStop(0.55, "#7a1a08"); g.addColorStop(1, "#ff7a1c"); } else { g.addColorStop(0, "#07080f"); g.addColorStop(1, "#000"); }
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
  if (th === "fire" || th === "cave") { ctx.fillStyle = "rgba(255,200,80,.7)"; for (let x = 0; x < W; x += 14) ctx.fillRect(x, H - 24 + Math.sin((x + cam) * 0.05 + e.t * 0.1) * 7, 14, 30); }
}

// ------------------------------------------------------------------ terreno
function tiles(e: GameEngine, cam: number) {
  const ctx = e.ctx, A = e.assets.level, L = e.level, x0 = cam - 10, x1 = cam + W + 10;
  const gi = A.ground, [gw] = D(gi);
  for (const [c0, c1] of e.groundSpans) {
    const a = c0 * T, b = c1 * T; if (b < x0 || a > x1) continue;
    const from = Math.max(a, x0), to = Math.min(b, x1);
    for (let k = Math.floor(from / gw); k * gw < to; k++) {
      const kx = k * gw, s = Math.max(kx, from), t = Math.min(kx + gw, to);
      if (t <= s) continue;
      ctx.drawImage(gi, ((s - kx) / gw) * gi.naturalWidth, 0, ((t - s) / gw) * gi.naturalWidth, gi.naturalHeight, s - cam, GR * T, t - s + 0.5, 3 * T);
    }
    ctx.fillStyle = "rgba(0,0,0,.6)"; if (a >= x0) ctx.fillRect(a - cam, GR * T, 3, 3 * T); if (b <= x1) ctx.fillRect(b - cam - 3, GR * T, 3, 3 * T);
  }
  for (const r of e.runs) {
    const a = r.c * T, b = (r.c + r.len) * T; if (b < x0 || a > x1) continue;
    const p = r.thin ? "blk2" : "blk1", l = A[`${p}-l`], m = A[`${p}-m`], rr = A[`${p}-r`];
    const [lw, h] = D(l), [mw] = D(m), [rw] = D(rr), y = r.r * T, hh = r.thin ? h : T, sc = hh / h;
    ctx.drawImage(l, a - cam, y, lw * sc, hh);
    const mid0 = a + lw * sc, mid1 = b - rw * sc, mws = mw * sc;
    for (let x = mid0; x < mid1; x += mws) { const w = Math.min(mws, mid1 - x); ctx.drawImage(m, 0, 0, (w / mws) * m.naturalWidth, m.naturalHeight, x - cam, y, w + 0.5, hh); }
    ctx.drawImage(rr, b - rw * sc - cam, y, rw * sc, hh);
  }
  // cajas ♪
  const c0 = Math.max(0, Math.floor(cam / T) - 1), c1 = Math.min(L.cols - 1, Math.floor((cam + W) / T) + 1);
  for (let r = 0; r < GR; r++) for (let c = c0; c <= c1; c++) {
    const v = L.tiles[r * L.cols + c]; if (v !== Q && v !== U) continue;
    const bump = e.bumps.get(r * L.cols + c) ?? 0, oy = bump ? -Math.sin((bump / 10) * Math.PI) * 16 : 0, x = c * T - cam, y = r * T + oy;
    if (v === Q) {
      const pulse = 0.18 + 0.12 * Math.sin(e.t * 0.08 + c);
      ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x + T / 2, y + T / 2, 6, x + T / 2, y + T / 2, 52); g.addColorStop(0, `rgba(255,220,90,${pulse})`); g.addColorStop(1, "rgba(255,200,60,0)"); ctx.fillStyle = g; ctx.fillRect(x - 30, y - 30, T + 60, T + 60); ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(e.assets.objs.box, x, y, T, T);
    } else ctx.drawImage(e.assets.objs["box-used"], x, y, T, T);
  }
  void B; void ROWS;
}

// ------------------------------------------------------------------ decorado (checkpoints y meta)
function senyera(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, th: ThemeId, wave = 5) {
  const n = 9, bh = h / n;
  for (let i = 0; i < n; i++) for (let s = 0; s < w; s += 4) { ctx.fillStyle = tint(th, i % 2 === 0 ? "#fcdd09" : "#da121a"); ctx.fillRect(x + s, y + i * bh + Math.sin(t * 0.08 + s * 0.08) * wave * (s / w), 4.5, bh + 0.8); }
}
function decor(e: GameEngine, cam: number, th: ThemeId) {
  const ctx = e.ctx;
  for (const c of e.checkpoints) {
    const x = c.x - cam; if (x < -80 || x > W + 80) continue;
    ctx.fillStyle = tint(th, "#cfc7b8"); ctx.fillRect(x - 3, GR * T - 190, 6, 190); ctx.fillStyle = tint(th, "#e8c86a"); ctx.beginPath(); ctx.arc(x, GR * T - 192, 7, 0, 7); ctx.fill();
    const raise = c.on ? 1 : 0.0; const fy = GR * T - 186 + (1 - raise) * 100;
    if (c.on) senyera(ctx, x + 3, fy, 62, 40, e.t, th); else { ctx.globalAlpha = 0.6; senyera(ctx, x + 3, fy, 62, 40, 0, th, 0); ctx.globalAlpha = 1; }
  }
  // basílica de Santa Maria (meta)
  const L = e.level, gx = L.goalX - cam; if (gx < -340 || gx > W + 40) return;
  const g0 = GR * T, st = (c: string) => tint(th, c), ol = "rgba(40,26,16,.9)";
  const tower = (x: number) => {
    ctx.fillStyle = st("#d9c9a3"); ctx.fillRect(x, g0 - 330, 84, 330); ctx.fillStyle = st("#bba983"); ctx.fillRect(x + 62, g0 - 330, 22, 330);
    ctx.fillStyle = st("#a24b34"); ctx.beginPath(); ctx.moveTo(x - 8, g0 - 330); ctx.lineTo(x + 42, g0 - 450); ctx.lineTo(x + 92, g0 - 330); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ol; ctx.lineWidth = 3; ctx.strokeRect(x, g0 - 330, 84, 330);
    ctx.fillStyle = "#1c120c"; for (const y of [g0 - 290, g0 - 200]) { ctx.beginPath(); ctx.moveTo(x + 28, y + 50); ctx.lineTo(x + 28, y + 14); ctx.arc(x + 42, y + 14, 14, Math.PI, 0); ctx.lineTo(x + 56, y + 50); ctx.closePath(); ctx.fill(); }
  };
  tower(gx); tower(gx + 216);
  ctx.fillStyle = st("#e2d3ad"); ctx.fillRect(gx + 84, g0 - 250, 132, 250); ctx.beginPath(); ctx.moveTo(gx + 76, g0 - 250); ctx.lineTo(gx + 150, g0 - 340); ctx.lineTo(gx + 224, g0 - 250); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ol; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeRect(gx + 84, g0 - 250, 132, 250);
  // rosetón
  ctx.fillStyle = st("#2d4f8f"); ctx.beginPath(); ctx.arc(gx + 150, g0 - 190, 34, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = st("#f2c230"); ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; ctx.beginPath(); ctx.moveTo(gx + 150, g0 - 190); ctx.lineTo(gx + 150 + Math.cos(a) * 34, g0 - 190 + Math.sin(a) * 34); ctx.stroke(); }
  // portal
  const open = e.goalOpen;
  ctx.fillStyle = open ? "#ffcf6a" : "#1c120c"; ctx.beginPath(); ctx.moveTo(gx + 110, g0); ctx.lineTo(gx + 110, g0 - 100); ctx.quadraticCurveTo(gx + 150, g0 - 175, gx + 190, g0 - 100); ctx.lineTo(gx + 190, g0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ol; ctx.lineWidth = 4; ctx.stroke();
  if (open) { const gg = ctx.createRadialGradient(gx + 150, g0 - 60, 5, gx + 150, g0 - 60, 120); gg.addColorStop(0, `rgba(255,240,170,${0.6 + 0.2 * Math.sin(e.t * 0.1)})`); gg.addColorStop(1, "rgba(255,200,80,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gg; ctx.fillRect(gx + 20, g0 - 200, 260, 200); ctx.globalCompositeOperation = "source-over"; }
  else { ctx.strokeStyle = "#5a5a66"; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(gx + 118 + i * 16, g0); ctx.lineTo(gx + 118 + i * 16, g0 - 120); ctx.stroke(); } }
  ctx.fillStyle = tint(th, "#cfc7b8"); ctx.fillRect(gx + 40, g0 - 520, 5, 90); senyera(ctx, gx + 45, g0 - 520, 70, 44, e.t, th);
}

// ------------------------------------------------------------------ coleccionables
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = "source-over";
}
const PK: Record<string, string> = { heart: "heart", fire: "gralla-fire", wings: "wings", drum: "drum", gold: "gralla-gold", green: "gralla-green", purple: "gralla-purple", red: "gralla-red" };
const PGLOW: Record<string, string> = { heart: "rgba(255,90,120,.45)", fire: "rgba(255,150,40,.5)", wings: "rgba(255,235,170,.5)", drum: "rgba(230,170,100,.4)", gold: "rgba(255,215,70,.55)", green: "rgba(90,255,130,.5)", purple: "rgba(190,110,255,.5)", red: "rgba(255,70,70,.5)" };
function collectibles(e: GameEngine, cam: number) {
  const ctx = e.ctx, O = e.assets.objs;
  const money = O.money, [mw, mh] = D(money);
  for (const n of e.notes) {
    if (n.got) continue; const x = n.x - cam; if (x < -40 || x > W + 40) continue;
    const bob = Math.sin(e.t * 0.07 + n.ph) * 4, spin = Math.max(0.35, Math.abs(Math.cos(e.t * 0.05 + n.ph))), w = mw * spin;
    const cy = n.y + bob, r = 25 * (0.55 + 0.45 * spin), dg = ctx.createRadialGradient(x - 6, cy - 8, 2, x, cy, r);
    dg.addColorStop(0, "#fff3a8"); dg.addColorStop(0.55, "#ffd23c"); dg.addColorStop(1, "#d98a10");
    ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(x, cy, r, 25, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(90,48,0,.85)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.drawImage(money, x - w * 0.34, cy - mh * 0.34, w * 0.68, mh * 0.68);
  }
  for (const k of e.pickups) {
    if (k.got) continue; const x = k.x - cam; if (x < -80 || x > W + 80) continue;
    const im = O[PK[k.type]], [w, h] = D(im), bob = Math.sin(e.t * 0.06 + k.ph) * 5;
    const s = k.type === "wings" ? 0.9 : 1; glow(ctx, x, k.y + bob, 56 + Math.sin(e.t * 0.1) * 6, PGLOW[k.type]);
    ctx.drawImage(im, x - (w * s) / 2, k.y + bob - (h * s) / 2, w * s, h * s);
  }
  for (const it of e.items) {
    const im = O[PK[it.type]], [w, h] = D(im), x = it.x + it.w / 2 - cam, y = it.y + it.h / 2;
    if (x < -80 || x > W + 80) continue; glow(ctx, x, y, 54, PGLOW[it.type]);
    ctx.drawImage(im, x - w / 2, y - h / 2 + Math.sin(e.t * 0.1) * 3, w, h);
  }
  for (const c of e.coinFx) { const t = c.t / 30; ctx.globalAlpha = 1 - t; ctx.drawImage(money, c.x - cam - mw / 2, c.y - 20 - Math.sin(t * Math.PI) * 90, mw, mh); ctx.globalAlpha = 1; }
}

// ------------------------------------------------------------------ enemigos
function drawPillars(e: GameEngine, cam: number) {
  const ctx = e.ctx, im = e.assets.chars["pillar-fire"];
  if (e.boss?.bossVariant === "aliga" && e.boss.state === "alive" && e.boss.mode === 3) {
    ctx.fillStyle = e.bolts.some((b) => b.t <= 0 && b.t > -4) ? "rgba(220,235,255,.35)" : "rgba(8,10,45,.45)"; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.fillStyle = "rgba(40,42,70,.9)";
    for (let i = 0; i < 11; i++) { ctx.beginPath(); ctx.ellipse(i * 130 + Math.sin(e.t * 0.03 + i) * 30, 10, 100, 45 + (i % 3) * 14, 0, 0, 7); ctx.fill(); }
  }
  for (const b of e.bolts) {
    const x = b.x - cam, hit = b.t <= 0, floor = GR * T;
    ctx.save(); ctx.lineCap = "round"; ctx.shadowColor = "#ffb52e"; ctx.shadowBlur = hit ? 28 : 8;
    if (!hit) {
      ctx.strokeStyle = "rgba(255,225,90,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, floor, 42, 11, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([6, 16]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floor); ctx.stroke();
    } else {
      const pts: [number, number][] = [[x, 0]];
      for (let y = 45; y < floor; y += 45) pts.push([x + Math.random() * 48 - 24, y]);
      pts.push([x, floor]);
      for (const [color, width] of [["#ffc226", 13], ["#fffbe0", 5]] as const) {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([a, c]) => ctx.lineTo(a, c));
        for (let n = 2; n < pts.length - 2; n += 3) { const [a, c] = pts[n], d = n % 2 ? 1 : -1; ctx.moveTo(a, c); ctx.lineTo(a + d * 35, c + 25); ctx.lineTo(a + d * 48, c + 65); }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  for (const w of e.twisters) {
    const x = w.x - cam;
    ctx.save(); ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const y = GR * T - 6 - i * 11, rx = 14 + i * 4.5, a = e.t * 0.45 + i * 0.9;
      ctx.strokeStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(175,190,240,.75)"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(x + Math.sin(e.t * 0.12 + i * 0.5) * i, y, rx, 7 + i * 0.5, 0, a, a + 4.4); ctx.stroke();
    }
    ctx.restore();
  }
  for (const p of e.pillars) {
    const x = p.x - cam;
    if (x < -100 || x > W + 100) continue;
    if (p.kind === "rocket") {
      const fy = GR * T;
      if (p.phase === "warning") {
        const k = 1 - p.t / p.max, pulse = 0.5 + Math.sin(e.t * 0.5) * 0.3;
        // marca en el suelo que se va cerrando + cohete que cae
        ctx.save(); ctx.strokeStyle = `rgba(255,${90 + 80 * k},60,${0.5 + pulse * 0.4})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(x, fy - 6, 70 - 28 * k, 16 - 6 * k, 0, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 24, fy - 6); ctx.lineTo(x + 24, fy - 6); ctx.moveTo(x, fy - 18); ctx.lineTo(x, fy + 6); ctx.stroke(); ctx.restore();
        const ry = -50 + k * k * (fy - 20 + 50);
        glow(ctx, x, ry + 20, 46, "rgba(255,150,60,.55)");
        ctx.fillStyle = "#e23b3b"; ctx.fillRect(x - 6, ry - 30, 12, 34); ctx.fillStyle = "#ffe070"; ctx.beginPath(); ctx.moveTo(x - 6, ry - 30); ctx.lineTo(x, ry - 46); ctx.lineTo(x + 6, ry - 30); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffb12e"; ctx.beginPath(); ctx.moveTo(x - 6, ry + 4); ctx.quadraticCurveTo(x, ry + 34 + Math.sin(e.t) * 6, x + 6, ry + 4); ctx.fill();
      } else {
        const k = 1 - p.t / p.max;
        glow(ctx, x, fy - 30, 30 + 90 * k, `rgba(255,${200 - 90 * k},80,${Math.max(0, p.t / p.max)})`);
      }
      continue;
    }
    if (p.phase === "warning") {
      const pulse = 0.55 + Math.sin(e.t * 0.35) * 0.25;
      glow(ctx, x, GR * T - 24, 58, `rgba(255,105,20,${pulse})`);
      ctx.save(); ctx.globalAlpha = 0.45 + pulse * 0.45;
      for (let i = -2; i <= 2; i++) {
        const fx = x + i * 13, fy = GR * T - 75 - Math.abs(i) * 9;
        ctx.fillStyle = "#ffb12e"; ctx.beginPath(); ctx.moveTo(fx, fy + 22);
        ctx.quadraticCurveTo(fx - 13, fy + 5, fx, fy - 13 - Math.sin(e.t * 0.4 + i) * 8);
        ctx.quadraticCurveTo(fx + 12, fy + 5, fx, fy + 22); ctx.fill();
      }
      ctx.restore();
    } else if (im) {
      // el pilar crece rápido al aparecer y se encoge/apaga justo antes de desaparecer
      const grow = Math.min(1, (p.max - p.t) / 9), fade = Math.min(1, p.t / 14), k = grow * (0.35 + 0.65 * fade);
      const [iw, ih] = D(im), h = 270 * k, w = (270 * iw) / ih * (0.7 + 0.3 * k);
      ctx.save(); ctx.globalAlpha = Math.max(0, fade);
      glow(ctx, x, GR * T - h / 2, 78, "rgba(255,90,20,.55)");
      ctx.drawImage(im, x - w / 2, GR * T - h, w, h);
      ctx.restore();
    }
  }
}

function drawEnemy(e: GameEngine, en: Enemy, cam: number) {
  const ctx = e.ctx, C = e.assets.chars, x = en.x + en.w / 2 - cam;
  if (x < -420 || x > W + 420) return;
  ctx.save();
  if (en.kind === "aliga" || (en.kind === "boss" && en.bossVariant === "aliga")) {
    if (en.state === "dying") ctx.globalAlpha = Math.max(0, 1 - en.t / 120);
    const im = C[`a-${aligaEnemy(en)}`], idle = C["a-idle"];
    if (im && idle) {
      const k = (130 / idle.naturalHeight) * (en.kind === "boss" ? 2.5 : 0.9), w = im.naturalWidth * k, h = im.naturalHeight * k;
      if (en.flash % 4 > 1) ctx.globalAlpha *= 0.5;
      ctx.drawImage(im, x - w / 2, en.y + en.h / 2 - h / 2, w, h);
    }
    ctx.restore(); return;
  }
  if (en.kind === "dev" || en.kind === "mage" || en.kind === "diablesa") {
    const side = en.dir > 0 ? "r" : "l", f = en.kind === "mage" ? (en.fireT > 0 ? 1 + (Math.floor(en.t / 3) % 2) : 1) : 1 + (Math.floor(en.t / 9) % 2);
    const im = C[`dev-${side}${f}`], [w, h] = D(im);
    const src: CanvasImageSource = en.kind === "mage" ? hueShift(im, "hue-rotate(235deg) saturate(1.25)") : en.kind === "diablesa" ? C["diablesa"] || hueShift(C["dev-" + side + "1"], "hue-rotate(195deg) brightness(1.2)") : im;
    const bx = x, by = en.y + en.h + 4;
    ctx.translate(bx, by);
    if (en.state === "squash") ctx.scale(1.25, 0.28); else if (en.state === "dying") { ctx.translate(0, -h / 2); ctx.rotate(en.t * 0.28 * (en.vx < 0 ? -1 : 1)); ctx.translate(0, h / 2); ctx.globalAlpha = Math.max(0, 1 - en.t / 90); }
    const bob = en.kind === "mage" && en.state === "alive" ? Math.sin(en.t * 0.12) * 2 : 0;
    ctx.drawImage(src, -w / 2, -h + bob, w, h);
    if (en.flash > 0 && en.flash % 2) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.6; ctx.drawImage(src, -w / 2, -h, w, h); }
    ctx.restore();
    if (en.kind === "mage" && en.fireT > 0) glow(ctx, x + en.dir * 50, en.y + 26, 30 + en.fireT, "rgba(255,120,60,.8)");
    return;
  }
  // Dragalio, drac, toros i cap final. Fins que arribin els frames propis,
  // els toros fan servir el sprite del drac com a placeholder visual.
  const side = en.dir > 0 ? "r" : "l", flap = Math.floor((en.t + en.seed * 20) / (en.kind === "boss" ? 12 : 14)) % 2 === 0;
  const fallbackKey = `dr-${side}-${en.fireT > 0 ? "fire" : flap ? "open" : "fold"}`;
  const isBoss = en.kind === "boss", variantBoss = isBoss && en.bossVariant !== "dragon";
  // Momerota / Momeroteta (jefes y enemigos pequeños): siempre en el suelo, apoyadas sobre los pies
  const mvar = variantBoss ? en.bossVariant : en.kind === "momerota" ? "momerota" : en.kind === "momeroteta" ? "momeroteta" : null;
  const customId = en.kind === "dragalio" ? "dragalio" : en.kind === "bull" ? "toro-1" : en.kind === "bull2" ? "toro-2" : "";
  const bossSpecial = en.kind === "boss" && (en.mode === 2 || (en.bossVariant !== "dragon" && en.fireT > 0));
  const bossSpriteKey = en.bossVariant === "momerota" ? "boss-momerota-special" : en.bossVariant === "momeroteta" ? "boss-momeroteta-special" : "boss-dragon-special";
  const customFrame = mvar && !isBoss ? `boss-${mvar}-${en.fireT > 0 ? "special" : "idle"}` : en.kind === "boss" && en.bossVariant !== "dragon" && !bossSpecial ? `boss-${en.bossVariant}-idle` :
    en.kind === "boss" && bossSpecial ? bossSpriteKey :
    en.kind === "boss" && en.fireT > 0 ? `boss-special-${Math.floor(en.t / 6) % 2 + 1}` :
    customId ? `enemy-${customId}-${en.fireT > 0 ? `fire-${Math.floor(en.t / 6) % 2 + 1}` : `idle-${Math.floor(en.t / 12) % 2 + 1}`}` : "";
  const im = (customFrame && C[customFrame]) || C[fallbackKey], [w0, h0] = D(im);
  // Tamaño "normal" del jefe en pantalla: el drac usa su sprite abierto; la Momerota/Momeroteta, un ancho fijo.
  const refIm = mvar ? (C[`boss-${mvar}-idle`] || im) : (C[`dr-${side}-open`] || im), [rw0, rh0] = D(refIm);
  const s = mvar ? (isBoss ? 440 : 210) / rw0 : en.scale;
  let w = w0 * s, h = h0 * s;
  // El sprite de la habilidad (más grande en el archivo) se ajusta SIEMPRE a la caja del jefe: ni más grande ni más pequeño.
  if ((isBoss && (bossSpecial || customFrame.startsWith("boss-special"))) || (mvar && !isBoss && en.fireT > 0)) { const k = Math.min((rw0 * s) / w0, (rh0 * s) / h0); w = w0 * k; h = h0 * k; }
  const cy = en.y + en.h / 2;
  // las momerotas van sobre el suelo: origen en los pies + un pequeño bote al caminar
  const walking = !!mvar && en.state === "alive" && Math.abs(en.vx) > 0.4, hop = walking ? -Math.abs(Math.sin(en.t * 0.28)) * 7 : 0;
  ctx.translate(x, mvar ? en.y + en.h + 6 + hop : cy);
  if (mvar && walking) ctx.rotate(Math.sin(en.t * 0.28) * 0.025);
  if (mvar && en.kind === "boss" && (en.mode === 3 || (en.mode === 2 && en.onGround))) ctx.rotate(Math.sin(en.t * 0.5) * 0.03);
  if (mvar && en.dir < 0) ctx.scale(-1, 1);
  else if (isBoss && en.dir < 0 && bossSpecial) ctx.scale(-1, 1);
  const yTop = mvar ? -h : -h / 2 + 8 * s;
  if (en.state === "dying") { ctx.rotate(en.kind === "boss" ? Math.sin(en.t * 0.5) * 0.08 : en.t * 0.2); if (en.kind === "boss") ctx.globalAlpha = Math.max(0, 1 - Math.max(0, en.t - 80) / 80); else ctx.globalAlpha = Math.max(0, 1 - en.t / 90); }
  if (en.kind === "boss" && en.mode === 1 && en.t < 40) ctx.rotate(Math.sin(en.t * 1.2) * 0.04);
  ctx.drawImage(im, -w / 2, yTop, w, h);
  if (en.flash > 0 && en.flash % 2) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.65; ctx.drawImage(im, -w / 2, yTop, w, h); }
  ctx.restore();
  if (en.fireT > 14 && en.state === "alive") glow(ctx, x + en.dir * (w / 2 - 10), mvar ? en.y + (isBoss ? 60 : 28) : cy - 6 * s, (mvar ? 30 : 40 * s), "rgba(255,140,40,.55)");
}

// ------------------------------------------------------------------ jugador
function drawPlayer(e: GameEngine, cam: number) {
  const ctx = e.ctx, p = e.p, C = e.assets.chars, w = p.wings > 0;
  let key: string, flip = false;
  if (p.dead) key = C[`gb-${e.characterId}-hurt`] ? `gb-${e.characterId}-hurt` : "p-burn";
  else if (p.special > 0) {
    const frame = Math.floor(p.specialT / 6) % 2 + 1;
    key = p.specialT < 24 ? `gb-${e.characterId}-special-prepare-${frame}` : `gb-${e.characterId}-special-use-${frame}`;
  }
  else if (p.win) key = "p-pose";
  else if (p.shoot > 0) key = p.onGround && Math.abs(p.vx) < 0.5 ? "p-idle-gralla" : p.face > 0 ? "p-gralla-r" : "p-gralla-l";
  else if (!p.onGround) key = (w ? "p-wjump-" : "p-jump-") + (p.face > 0 ? "r" : "l");
  else if (Math.abs(p.vx) > 0.6) key = (w ? "p-wrun-" : "p-run-") + (p.face > 0 ? "r" : "l") + (1 + (Math.floor(p.anim * 0.5) % 2));
  else { key = p.idleT > 280 && p.idleT % 420 < 130 ? "p-pose" : w ? "p-idle-wings" : "p-idle"; flip = p.face < 0 && key !== "p-pose"; }
  const characterKey = key.startsWith("gb-") ? key : `gb-${e.characterId}-${key.replace(/^p-/, "")}`;
  const pre = ({ geganta: "g", toneta: "t", manelo: "m", aliga: "a" } as Record<string, string>)[e.characterId];
  const get = (n: string) => C[`${pre}-${n}`] || C[`${pre}-${n}-w`];
  const exact = pre && key.startsWith("p-") ? get(key.slice(2)) : undefined;
  const al = e.characterId === "aliga" && !p.dead ? aligaPlayer(e) : null;
  const own = (al && C[`a-${al.name}`]) || C[characterKey] || exact || (pre ? get("idle") : undefined);
  if (own && !exact && !C[characterKey]) flip = p.face < 0;
  if (al) flip = al.flip;
  const im = own || (e.characterId === "aliga" ? C["a-idle"] : undefined) || C[key] || C["p-idle"];
  const k = e.characterId === "aliga" ? 130 / (C["a-idle"]?.naturalHeight || 570) : im.naturalHeight > 300 ? 120 / (get("idle")?.naturalHeight || im.naturalHeight) : 0.5;
  const dw = im.naturalWidth * k, dh = im.naturalHeight * k; let a = own ? 0.5 : PLAYER_ANCHOR[key] ?? 0.5; if (flip) a = 1 - a;
  const cx = p.x + p.w / 2 - cam, bottom = p.y + p.h + 3;
  if (p.invuln > 0 && !p.dead && Math.floor(p.invuln / 4) % 2 === 0 && p.win === 0) return;
  const gy = p.y + 45 - (p.giant > 0 ? 30 : 0), gr = (p.giant > 0 ? 120 : 78) + Math.sin(e.t * 0.1) * 8;
  if (w || p.fire) glow(ctx, cx, gy, gr, w ? "rgba(255,225,140,.28)" : "rgba(255,130,40,.28)");
  if (p.star > 0) glow(ctx, cx, gy, gr + 20, `hsla(${(e.t * 9) % 360},100%,60%,.55)`);
  if (p.turbo > 0) glow(ctx, cx, gy, gr, "rgba(80,255,140,.35)");
  if (p.giant > 0) glow(ctx, cx, gy, gr, "rgba(255,70,60,.35)");
  if (p.shield > 0) { const rr = (p.giant > 0 ? 110 : 76), bc = gy; const sg = ctx.createRadialGradient(cx, bc, rr * 0.5, cx, bc, rr); sg.addColorStop(0, "rgba(190,130,255,.04)"); sg.addColorStop(1, `rgba(200,150,255,${0.35 + 0.1 * Math.sin(e.t * 0.2)})`); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, bc, rr, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(235,215,255,.8)"; ctx.lineWidth = 2.5; ctx.stroke(); }
  const moving = p.onGround && Math.abs(p.vx) > 0.6 && !p.dead && !p.win, sp = Math.min(1, Math.abs(p.vx) / 7.4), step = p.anim * 0.5;
  let bob = 0, lean = 0, sy = 1, sxs = 1;
  if (moving) { bob = -Math.abs(Math.sin(step * Math.PI)) * (8 + 6 * sp); lean = p.face * (0.07 + 0.1 * sp); sy = 1 + 0.07 * Math.sin(step * Math.PI * 2); sxs = 1 - (sy - 1) * 0.6; }
  else if (!p.onGround && !p.dead) { lean = Math.max(-0.14, Math.min(0.14, p.vy * 0.007)) * p.face; if (p.vy < -8) sy = 1.05; }
  else if (!p.dead && !p.win) sy = 1 + 0.014 * Math.sin(e.t * 0.06);
  if (p.squash > 0) { sy *= 1 - p.squash * 0.012; sxs *= 1 + p.squash * 0.012; }
  const gs = p.giant > 0 ? 1.45 : 1;
  const drawIt = (dx: number, alpha: number) => {
    ctx.save(); ctx.translate(cx + dx, bottom + bob); ctx.rotate(lean); ctx.scale(sxs * gs * (flip ? -1 : 1), sy * gs);
    if (p.dead) ctx.rotate(Math.sin(p.dead * 0.4) * 0.08);
    ctx.globalAlpha = alpha * (p.win > 60 ? Math.max(0, 1 - (p.win - 60) / 80) : 1);
    ctx.drawImage(im, (flip ? -(1 - a) : -a) * dw, -dh, dw, dh);
    if (p.pounding && dx === 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.drawImage(im, (flip ? -(1 - a) : -a) * dw, -dh - 26, dw, dh); }
    ctx.restore();
  };
  if (moving && (Math.abs(p.vx) > 6 || p.turbo > 0)) { drawIt(-p.face * 30, 0.14); drawIt(-p.face * 15, 0.26); }
  drawIt(0, 1);
}

function shots(e: GameEngine, cam: number) {
  const ctx = e.ctx, fb = e.assets.objs.fireball, [w, h] = D(fb);
  for (const s of e.shots) {
    const x = s.x - cam; if (x < -60 || x > W + 60) continue;
    const k = s.kind === "ball" ? 1.5 : s.kind === "flame" ? 2.4 : s.kind === "wave" ? 2.7 : 1.8, sc = (s.r * k) / w;
    glow(ctx, x, s.y, s.r * 3, s.hostile ? "rgba(255,90,30,.6)" : "rgba(255,170,50,.6)");
    ctx.save(); ctx.translate(x, s.y); ctx.rotate(s.kind === "ball" ? e.t * 0.3 : (s.vx > 0 ? -1 : 1) * 0.0 + Math.sin(e.t * 0.5 + s.x) * 0.2);
    ctx.drawImage(fb, -w * sc / 2, -h * sc / 2, w * sc, h * sc); ctx.restore();
  }
}

// ------------------------------------------------------------------ efectos
function effects(e: GameEngine, cam: number) {
  const ctx = e.ctx;
  for (const r of e.rings) { const t = r.t / 28; ctx.strokeStyle = `rgba(255,230,170,${1 - t})`; ctx.lineWidth = 10 * (1 - t) + 2; ctx.beginPath(); ctx.ellipse(r.x - cam, r.y - 6, r.r * t, r.r * t * 0.28, 0, 0, 7); ctx.stroke(); }
  for (const q of e.parts) {
    const x = q.x - cam; if (x < -30 || x > W + 30) continue; const a = Math.max(0, q.life / q.max);
    if (q.kind === "dot" || q.kind === "smoke") { ctx.globalAlpha = a; ctx.fillStyle = q.color; const s = q.kind === "smoke" ? q.size * (1.6 - a) : q.size * a + 1; ctx.beginPath(); ctx.arc(x, q.y, s, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    else if (q.kind === "ember") { ctx.globalAlpha = a; glow(ctx, x, q.y, q.size * 3, q.color); ctx.globalAlpha = 1; }
    else if (q.kind === "star") { ctx.globalAlpha = a; ctx.fillStyle = q.color; const s = q.size * (0.5 + a); ctx.beginPath(); ctx.moveTo(x, q.y - s * 1.6); ctx.lineTo(x + s * 0.5, q.y); ctx.lineTo(x, q.y + s * 1.6); ctx.lineTo(x - s * 0.5, q.y); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - s * 1.6, q.y); ctx.lineTo(x, q.y + s * 0.5); ctx.lineTo(x + s * 1.6, q.y); ctx.lineTo(x, q.y - s * 0.5); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
  }
  for (const p of e.pops) { const a = Math.min(1, (70 - p.t) / 25), y = p.y - p.t * 0.9; ctx.globalAlpha = a; text(ctx, p.text, p.x - cam, y, p.big ? 26 : 20, p.color, "center"); ctx.globalAlpha = 1; }
}
function atmosphere(e: GameEngine, th: ThemeId) {
  const ctx = e.ctx;
  if (th === "night" || th === "fire" || th === "cave" || th === "royal") { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, th === "night" ? "rgba(0,0,20,.5)" : th === "royal" ? "rgba(20,0,40,.5)" : "rgba(40,0,0,.45)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (e.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${e.flash / 20})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ HUD
function hud(e: GameEngine) {
  const ctx = e.ctx, p = e.p, O = e.assets.objs;
  ctx.setTransform(e.scale, 0, 0, e.scale, e.ox, e.oy); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, "rgba(8,5,3,.78)"); g.addColorStop(1, "rgba(8,5,3,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 96);
  // corazones
  const hs = O.heart, [hw, hh] = D(hs);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = i < p.hp ? 1 : 0.22; const pulse = i < p.hp && p.hp === 1 ? 1 + Math.sin(e.t * 0.25) * 0.08 : 1; ctx.drawImage(hs, 18 + i * 42, 14, hw * 0.9 * pulse, hh * 0.9 * pulse); }
  ctx.globalAlpha = 1; text(ctx, `VIDES ×${Math.max(0, e.lives)}`, 20, 76, 15, "#e8c86a");
  // inventario: 3 ranuras con tecla
  const invIcon: Record<string, string> = { fire: "gralla-fire", wings: "wings", drum: "drum", gold: "gralla-gold", green: "gralla-green", purple: "gralla-purple", red: "gralla-red" };
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 56, y = 84, it = e.inv[i];
    ctx.fillStyle = "rgba(10,6,2,.7)"; ctx.strokeStyle = it ? "rgba(255,226,120,.95)" : "rgba(200,168,75,.4)"; ctx.lineWidth = it ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, 48, 48, 9); ctx.fill(); ctx.stroke();
    if (it) { const im = O[invIcon[it]], [w, h] = D(im), k = Math.min(36 / w, 38 / h); glow(ctx, x + 24, y + 24, 30, "rgba(255,220,120,.35)"); ctx.drawImage(im, x + 24 - (w * k) / 2, y + 24 - (h * k) / 2 + Math.sin(e.t * 0.08 + i) * 1.5, w * k, h * k); }
    text(ctx, e.keyLabel(("slot" + (i + 1)) as "slot1"), x + 40, y + 44, 13, "#e8c86a", "right");
  }
  // poderes activos (con barra de tiempo)
  let px = 232;
  const act: { icon: string; frac: number | null }[] = [];
  if (p.fire) act.push({ icon: "gralla-fire", frac: null });
  if (p.wings > 0) act.push({ icon: "wings", frac: p.wings / 1500 });
  if (p.drum) act.push({ icon: "drum", frac: null });
  if (p.star > 0) act.push({ icon: "gralla-gold", frac: p.star / 600 });
  if (p.turbo > 0) act.push({ icon: "gralla-green", frac: p.turbo / 900 });
  if (p.shield > 0) act.push({ icon: "gralla-purple", frac: p.shield / 1200 });
  if (p.giant > 0) act.push({ icon: "gralla-red", frac: p.giant / 720 });
  for (const a of act) {
    const im = O[a.icon], [w, h] = D(im), k = Math.min(40 / w, 40 / h);
    ctx.drawImage(im, px + 20 - (w * k) / 2, 12, w * k, h * k);
    if (a.frac != null) { ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(px, 56, 40, 6); ctx.fillStyle = a.frac < 0.2 ? "#ff7a5a" : "#ffe9a8"; ctx.fillRect(px, 56, 40 * a.frac, 6); }
    px += 48;
  }
  // puntuación y nivel
  text(ctx, String(e.score).padStart(7, "0"), W / 2, 40, 34, "#fff", "center", "Cinzel Decorative");
  text(ctx, `${e.levelIndex + 1} · ${e.level.name.toUpperCase()}`, W / 2, 66, 14, "#e8c86a", "center");
  // notas, tiempo, gralles
  const mo = O.money, [mw, mh] = D(mo); ctx.drawImage(mo, W - 232, 12, mw * 0.9, mh * 0.9);
  text(ctx, `${e.noteCount}/${e.totalNotes}`, W - 190, 40, 24, "#ffe070");
  const tt = Math.floor(e.t / 60); text(ctx, `${String(Math.floor(tt / 60)).padStart(2, "0")}:${String(tt % 60).padStart(2, "0")}`, W - 24, 36, 22, "#fff", "right");
  ["gold", "green", "purple", "red"].forEach((c, i) => { const im = O[`gralla-${c}`], [w, h] = D(im), got = e.grallas[c]; ctx.globalAlpha = got ? 1 : 0.25; if (!got) ctx.filter = "grayscale(1)"; ctx.drawImage(im, W - 128 + i * 30, 50, w * 0.42, h * 0.42); ctx.filter = "none"; });
  ctx.globalAlpha = 1;
  // jefe
  const bs = e.boss;
  if (bs && e.arenaLocked && bs.state === "alive" && e.bossIntro <= 0) {
    const bw = 520, x = W / 2 - bw / 2, y = H - 46; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(x - 4, y - 4, bw + 8, 26); ctx.fillStyle = "#3a0d0a"; ctx.fillRect(x, y, bw, 18);
    const gr = ctx.createLinearGradient(x, 0, x + bw, 0); gr.addColorStop(0, "#ff5a2a"); gr.addColorStop(1, "#ffd23c"); ctx.fillStyle = gr; ctx.fillRect(x, y, bw * Math.max(0, bs.hp / bs.maxHp), 18);
    text(ctx, BOSS_NAME[bs.bossVariant], W / 2, y - 10, 14, "#ffd9a0", "center");
  }
  // pista
  if (e.hint) {
    const hint = e.hint === "move" ? `${e.keyLabel("left")} ${e.keyLabel("right")} moure  ·  ${e.keyLabel("jump")} saltar  ·  ${e.keyLabel("run")} córrer` : e.hint;
    ctx.font = "700 20px Cinzel, Georgia, serif"; const tw = ctx.measureText(hint).width + 44, a = Math.min(1, e.hintT / 30);
    ctx.globalAlpha = a; ctx.fillStyle = "rgba(10,6,4,.72)"; ctx.strokeStyle = "rgba(232,200,106,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(W / 2 - tw / 2, H - 110, tw, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff4d0"; ctx.textAlign = "center"; ctx.fillText(hint, W / 2, H - 80); ctx.globalAlpha = 1;
  }
  // título de nivel
  if (e.banner > 0 && e.levelIndex >= 0) {
    const t = e.banner, a = Math.min(1, t / 40) * Math.min(1, (200 - t) / 20 + 0.01), off = (1 - Math.min(1, (200 - t) / 30)) * 60;
    ctx.globalAlpha = Math.max(0, a); text(ctx, `NIVELL ${e.levelIndex + 1}`, W / 2 - off, 250, 24, "#e8c86a", "center");
    text(ctx, e.level.name, W / 2 + off, 310, 54, "#fff", "center", "Cinzel Decorative"); text(ctx, e.level.subtitle, W / 2, 352, 22, "#ffd9a0", "center"); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
