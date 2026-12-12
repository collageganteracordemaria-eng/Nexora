import type { ThemeId } from "./sprites";

export const T = 60; // tamaño de casilla
export const ROWS = 12;
export const GR = 9; // fila de la superficie del suelo
export const W = 1280;
export const H = 720;

/** 0 vacío · 1 suelo · 2 bloque de piedra · 3 caja ♪ · 4 caja usada · 5 plataforma fina (se atraviesa desde abajo) */
export const E = 0, G = 1, B = 2, Q = 3, U = 4, TH = 5;
export const isSolid = (v: number) => v === G || v === B || v === Q || v === U;

export type BoxContent = "money" | "fire" | "wings" | "drum" | "heart" | "gold" | "green" | "purple" | "red";
export type PickupType = "heart" | "fire" | "wings" | "drum" | "gold" | "green" | "purple" | "red";
export type EnemyKind = "dev" | "mage" | "dragon" | "dragalio" | "bull" | "bull2" | "momerota" | "momeroteta" | "aliga" | "diablesa" | "boss";
/** Poderes que se guardan en el inventario (cada gralla tiene el suyo). */
export type Power = Exclude<PickupType, "heart">;
export const GRALLA_COLORS = ["gold", "green", "purple", "red"] as const;

export type BossVariant = "dragon" | "momerota" | "momeroteta" | "aliga";
export const BOSS_NAME: Record<BossVariant, string> = { dragon: "EL GRAN DRAC", momerota: "LA MOMEROTA", momeroteta: "LA MOMEROTETA", aliga: "L'ÀLIGA REIAL" };
export const BOSS_LABEL: Record<BossVariant, string> = { dragon: "El gran drac", momerota: "La Momerota", momeroteta: "La Momeroteta", aliga: "L'Àliga" };
export const BOSS_INTRO: Record<BossVariant, string> = { dragon: "EL GRAN DRAC DE MATARÓ!", momerota: "LA MOMEROTA ES DESPERTA!", momeroteta: "LA MOMEROTETA, LA REINA DE LA FESTA!", aliga: "L'ÀLIGA DOMINA EL CIM!" };
export interface EnemySpawn { kind: EnemyKind; x: number; y: number; edge?: boolean; range?: number; bossVariant?: BossVariant }
export interface LevelDef {
  id: number; name: string; subtitle: string; blurb: string; theme: ThemeId; difficulty: number; par: number;
  cols: number; tiles: Uint8Array; boxes: Record<number, BoxContent>;
  notes: { x: number; y: number }[]; pickups: { type: PickupType; x: number; y: number }[];
  enemies: EnemySpawn[]; checkpoints: number[]; goalX: number; arenaX?: number; startX: number; boss?: BossVariant;
}

class Builder {
  tiles: Uint8Array; boxes: Record<number, BoxContent> = {}; notes: { x: number; y: number }[] = [];
  pickups: LevelDef["pickups"] = []; enemies: EnemySpawn[] = []; checks: number[] = []; c = 0; goalX = 0; arenaX?: number; boss?: BossVariant;
  constructor(public cols: number, public d: number) { this.tiles = new Uint8Array(cols * ROWS); }
  set(c: number, r: number, v: number) { if (c >= 0 && c < this.cols && r >= 0 && r < ROWS) this.tiles[r * this.cols + c] = v; }
  ground(c: number, w: number) { for (let i = 0; i < w; i++) for (let r = GR; r < ROWS; r++) this.set(c + i, r, G); }
  block(c: number, r: number, w = 1, h = 1) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) this.set(c + i, r + j, B); }
  thin(c: number, r: number, w: number) { for (let i = 0; i < w; i++) this.set(c + i, r, TH); }
  box(c: number, r: number, content: BoxContent) { this.set(c, r, Q); this.boxes[r * this.cols + c] = content; }
  line(c: number, r: number, n: number) { for (let i = 0; i < n; i++) this.notes.push({ x: (c + i) * T + T / 2, y: r * T + T / 2 }); }
  arc(c: number, r: number, n: number, h = 1.6) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.notes.push({ x: (c + i) * T + T / 2, y: r * T + T / 2 - Math.sin(Math.PI * t) * h * T }); } }
  pick(type: PickupType, c: number, r: number) { this.pickups.push({ type, x: c * T + T / 2, y: r * T + T / 2 }); }
  dev(c: number, row = GR, edge = false) { this.enemies.push({ kind: "dev", x: c * T + T / 2, y: row * T, edge }); }
  mage(c: number, row = GR) { this.enemies.push({ kind: "mage", x: c * T + T / 2, y: row * T }); }
  dragon(c: number, r: number, range = 5) { this.enemies.push({ kind: "dragon", x: c * T + T / 2, y: r * T, range: range * T }); }
  dragalio(c: number, r: number, range = 4) { this.enemies.push({ kind: "dragalio", x: c * T + T / 2, y: r * T, range: range * T }); }
  bull(c: number, variant: 1 | 2 = 1) { this.enemies.push({ kind: variant === 1 ? "bull" : "bull2", x: c * T + T / 2, y: GR * T, range: 3 * T }); }
  /** Momerota / Momeroteta pequeñas: caminan por el suelo, embisten y lanzan fuegos artificiales. */
  momerota(c: number) { this.enemies.push({ kind: "momerota", x: c * T + T / 2, y: GR * T }); }
  momeroteta(c: number) { this.enemies.push({ kind: "momeroteta", x: c * T + T / 2, y: GR * T }); }
  aliga(c: number, r: number) { this.enemies.push({ kind: "aliga", x: c * T, y: r * T, range: 4 * T }); }
  diablesa(c: number) { this.enemies.push({ kind: "diablesa", x: c * T + T / 2, y: GR * T }); }
  check(c: number) { this.checks.push(c * T + T / 2); }
  /** Tramo de suelo de longitud len; fn recibe la columna inicial. Avanza el cursor. */
  seg(len: number, fn?: (s: number) => void) { const s = this.c; this.ground(s, len); if (len >= 12) { this.line(s + 2 + ((len * 7) % 5), 8, 3); if (len >= 24) this.line(s + len - 8, 8, 4); } fn?.(s); this.c += len; return s; }
  gap(w: number, notes = true) { if (notes) this.arc(this.c - 1, 7, w + 2, 1.8); this.c += w; }
  /** Escalera ascendente + meseta + descendente. */
  stairs(h: number, top: number, extra?: (s: number, topRow: number) => void) {
    const s = this.c, len = h * 2 + top; this.ground(s, len);
    for (let i = 0; i < h; i++) { this.block(s + i, GR - 1 - i, 1, i + 1); this.block(s + len - 1 - i, GR - 1 - i, 1, i + 1); }
    this.block(s + h, GR - h, top, h);
    this.line(s + h, GR - h - 1, top);
    extra?.(s, GR - h); this.c += len;
  }
  /** Foso con plataformas flotantes de piedra y finas. */
  bridge(w: number, variant = 0) {
    const s = this.c;
    if (variant === 0) { this.block(s + 1, 7, 2); this.thin(s + 4, 6, 2); this.block(s + w - 3, 7, 2); }
    else if (variant === 1) { this.thin(s + 1, 7, 2); this.thin(s + 4, 6, 2); this.thin(s + 7, 5, 2); this.thin(s + w - 3, 7, 2); }
    else { this.block(s + 1, 7, 1); this.block(s + 3, 6, 1); this.block(s + 5, 7, 1); this.block(s + 7, 6, 1); this.block(s + w - 2, 7, 1); }
    this.arc(s, 5, w, 1.2); this.c += w;
  }
  /** «Castell» de blocs: torre en escalón con premio arriba. */
  castell(h: number, prize?: PickupType) {
    const s = this.c, len = h + 4; this.ground(s, len);
    for (let i = 0; i < h; i++) this.block(s + 1 + i, GR - 1 - i, 1, i + 1);
    this.block(s + h + 1, GR - h, 2, h);
    if (prize) this.pick(prize, s + h + 1, GR - h - 1); else this.line(s + h + 1, GR - h - 1, 2);
    this.c += len;
  }
}

/** Arena del cap final (40 columnas): plataformes per saltar-li al damunt i caixes de suport. */
function arena(b: Builder, boss: BossVariant) {
  b.boss = boss;
  b.arenaX = (b.c + 10) * T;
  b.seg(10);
  b.seg(40, (s) => {
    b.thin(s + 6, 6, 4); b.thin(s + 30, 6, 4); b.thin(s + 16, 4, 4);
    b.box(s + 12, 6, "fire"); b.box(s + 27, 6, "heart"); b.box(s + 20, 6, "drum");
    b.enemies.push({ kind: "boss", x: (s + 20) * T, y: 3 * T, bossVariant: boss });
  });
  b.goalX = (b.c + 1) * T;
  b.ground(b.c, 8); b.c += 8;
}

function finish(b: Builder) {
  b.seg(16, (s) => { b.line(s + 2, 8, 4); });
  b.goalX = (b.c - 8) * T;
  b.ground(b.c, 6); b.c += 6;
}

function build(id: number, cols: number, d: number, fn: (b: Builder) => void, meta: Pick<LevelDef, "name" | "subtitle" | "blurb" | "theme" | "par">): LevelDef {
  const b = new Builder(cols, d);
  fn(b);
  return { id, ...meta, difficulty: d, cols: b.cols, tiles: b.tiles, boxes: b.boxes, notes: b.notes, pickups: b.pickups, enemies: b.enemies, checkpoints: b.checks, goalX: b.goalX, arenaX: b.arenaX, startX: 2 * T, boss: b.boss };
}

const level1 = () => build(1, 350, 1, (b) => {
  // --- Pla de la Basílica: tutorial suau ---
  b.seg(26, (s) => { b.box(s + 7, 6, "money"); b.box(s + 9, 6, "fire"); b.box(s + 11, 6, "money"); b.line(s + 15, 8, 4); b.dev(s + 20); });
  b.gap(3);
  b.seg(16, (s) => { b.dev(s + 5); b.dev(s + 10); b.box(s + 3, 6, "money"); b.line(s + 12, 6, 3); });
  b.stairs(4, 4, (s, top) => { b.dev(s + 6, top, true); b.thin(s + 5, 3, 3); b.pick("green", s + 6, 2); });
  b.seg(10, (s) => { b.box(s + 4, 6, "money"); b.dev(s + 7); });
  b.gap(8, false); b.c -= 8; b.bridge(8, 0);
  b.seg(14, (s) => { b.check(s + 2); b.dev(s + 8); b.line(s + 4, 8, 3); });
  b.gap(4);
  b.seg(30, (s) => { b.dev(s + 6); b.dev(s + 10); b.dev(s + 13); b.mage(s + 24); b.box(s + 9, 6, "heart"); b.block(s + 18, 7, 3); b.line(s + 18, 6, 3); });
  b.gap(5);
  // --- Escala de l'àliga: camí alt ---
  b.seg(38, (s) => {
    b.box(s + 3, 6, "wings"); b.dev(s + 7);
    b.thin(s + 10, 6, 3); b.thin(s + 15, 4, 3); b.thin(s + 20, 2, 3); b.thin(s + 25, 4, 3);
    b.line(s + 10, 5, 3); b.line(s + 15, 3, 3); b.line(s + 20, 1, 3); b.pick("purple", s + 21, 1);
    b.dev(s + 30); b.dev(s + 33); b.box(s + 28, 6, "green");
  });
  b.gap(4);
  // --- Tabal i drac ---
  b.seg(36, (s) => {
    b.box(s + 3, 6, "drum"); b.dragon(s + 15, 3, 5); b.box(s + 18, 6, "money");
    b.dev(s + 23); b.dev(s + 25); b.dev(s + 27); b.line(s + 20, 8, 5); b.mage(s + 32);
  });
  b.seg(6, (s) => { b.check(s + 2); });
  b.gap(5);
  b.seg(12, (s) => { b.dev(s + 6); b.box(s + 4, 6, "money"); });
  b.gap(3);
  b.seg(8, (s) => { b.dev(s + 4); });
  b.gap(8, false); b.c -= 8; b.bridge(8, 1);
  b.seg(10, (s) => { b.box(s + 5, 6, "fire"); });
  b.castell(5, "red");
  b.seg(14, (s) => { b.dev(s + 4); b.dev(s + 8); b.mage(s + 12); });
  b.gap(4);
  // --- Recta final ---
  b.seg(40, (s) => {
    b.dev(s + 4); b.dev(s + 7); b.dragon(s + 14, 3, 4); b.box(s + 12, 6, "heart"); b.box(s + 14, 6, "gold");
    b.dev(s + 20); b.mage(s + 26); b.dev(s + 30); b.dragon(s + 34, 4, 3);
    b.thin(s + 22, 5, 3); b.thin(s + 26, 3, 3); b.thin(s + 30, 2, 3); b.pick("gold", s + 31, 1); b.line(s + 22, 4, 3);
  });
  finish(b);
}, { name: "Carrers de Mataró", subtitle: "Matí a la Riera", blurb: "Passeja pels carrers, pica les caixes ♪ i troba les quatre gralles de colors.", theme: "day", par: 170 });

const level2 = () => build(2, 280, 2, (b) => {
  b.seg(18, (s) => { b.box(s + 6, 6, "money"); b.box(s + 8, 6, "fire"); b.dev(s + 13); });
  b.gap(4);
  b.seg(12, (s) => { b.dev(s + 4); b.dev(s + 8); });
  b.stairs(3, 3, (s, top) => { b.mage(s + 4, top); b.pick("gold", s + 4, 4); });
  b.seg(8, (s) => { b.dev(s + 4); });
  b.gap(9, false); b.c -= 9; b.bridge(9, 2);
  b.seg(18, (s) => { b.check(s + 2); b.box(s + 5, 6, "wings"); b.dev(s + 10); b.dev(s + 13); });
  b.gap(5);
  b.seg(30, (s) => {
    b.dragon(s + 8, 3, 5); b.dev(s + 14); b.dev(s + 17); b.mage(s + 24); b.box(s + 12, 6, "purple");
    b.thin(s + 18, 6, 3); b.thin(s + 22, 4, 3); b.line(s + 18, 5, 3); b.line(s + 22, 3, 3); b.pick("green", s + 23, 3);
  });
  b.gap(4);
  b.seg(20, (s) => { b.box(s + 4, 6, "drum"); b.dev(s + 8); b.dev(s + 10); b.dev(s + 12); b.dev(s + 14); b.mage(s + 18); });
  b.gap(6, false); b.c -= 6; b.bridge(6, 1);
  b.seg(10, (s) => { b.check(s + 2); b.box(s + 6, 6, "red"); });
  b.castell(6, "purple");
  b.seg(22, (s) => { b.dev(s + 4); b.dev(s + 8); b.mage(s + 12); b.dragon(s + 16, 4, 4); b.box(s + 10, 6, "fire"); });
  b.gap(5);
  b.seg(14, (s) => { b.dev(s + 5); b.dev(s + 9); });
  b.gap(4);
  b.stairs(4, 5, (s, top) => { b.dev(s + 6, top, true); b.dev(s + 8, top, true); b.box(s + 6, top - 3, "money"); });
  b.seg(34, (s) => {
    b.dragon(s + 6, 3, 5); b.dragon(s + 18, 3, 5); b.dev(s + 10); b.dev(s + 13); b.dev(s + 24); b.mage(s + 28);
    b.box(s + 14, 6, "heart"); b.thin(s + 20, 5, 3); b.thin(s + 24, 3, 3); b.thin(s + 28, 1, 3); b.pick("red", s + 29, 0); b.line(s + 20, 4, 3);
  });
  finish(b);
}, { name: "Capvespre al Passeig", subtitle: "Cel de foc", blurb: "El sol es pon i els diables es desperten. Més drac, més salts, més foc.", theme: "sunset", par: 200 });

const level3 = () => build(3, 281, 3, (b) => {
  b.seg(16, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "wings"); b.dev(s + 12); });
  b.gap(5);
  b.seg(14, (s) => { b.dev(s + 4); b.mage(s + 10); });
  b.gap(7, false); b.c -= 7; b.bridge(7, 0);
  b.seg(16, (s) => { b.check(s + 2); b.dev(s + 6); b.dev(s + 9); b.dev(s + 12); b.box(s + 8, 6, "gold"); });
  b.stairs(4, 3, (s, top) => { b.mage(s + 5, top); b.pick("gold", s + 5, top - 4); b.thin(s + 4, top - 3, 3); });
  b.gap(4);
  b.seg(30, (s) => {
    b.dragon(s + 6, 3, 6); b.dragon(s + 20, 4, 5); b.dev(s + 12); b.dev(s + 15); b.mage(s + 26); b.box(s + 10, 6, "drum");
    b.thin(s + 8, 6, 3); b.thin(s + 12, 4, 3); b.thin(s + 16, 2, 3); b.pick("green", s + 17, 1); b.line(s + 8, 5, 3);
  });
  b.gap(9, false); b.c -= 9; b.bridge(9, 2);
  b.seg(14, (s) => { b.box(s + 4, 6, "heart"); b.dev(s + 8); b.mage(s + 11); });
  b.gap(6, false); b.c -= 6; b.bridge(6, 1);
  b.seg(10, (s) => { b.check(s + 2); b.box(s + 5, 6, "fire"); });
  b.castell(6, "purple");
  b.seg(26, (s) => { b.dev(s + 4); b.dev(s + 7); b.dev(s + 10); b.mage(s + 14); b.mage(s + 20); b.dragon(s + 16, 3, 4); });
  b.gap(5);
  b.seg(10, (s) => { b.box(s + 4, 6, "wings"); b.dev(s + 8); });
  b.gap(10, false); b.c -= 10; b.bridge(10, 2);
  b.stairs(5, 3, (s, top) => { b.dev(s + 6, top, true); b.dev(s + 8, top, true); });
  b.seg(40, (s) => {
    b.dragon(s + 6, 3, 5); b.dragon(s + 16, 3, 5); b.dragon(s + 26, 4, 5); b.dev(s + 10); b.dev(s + 13); b.dev(s + 20); b.mage(s + 23); b.mage(s + 33);
    b.box(s + 18, 6, "heart"); b.thin(s + 28, 5, 3); b.thin(s + 32, 3, 3); b.thin(s + 36, 1, 3); b.pick("red", s + 37, 0); b.line(s + 28, 4, 3);
  });
  finish(b);
}, { name: "Nit de Foc i Tabals", subtitle: "Correfoc", blurb: "La ciutat és a les fosques i només es veuen les guspires del correfoc.", theme: "night", par: 230 });

const level4 = () => build(4, 244, 4, (b) => {
  b.seg(14, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "purple"); b.dev(s + 11); });
  b.gap(5);
  b.seg(12, (s) => { b.dev(s + 4); b.dev(s + 8); b.mage(s + 10); });
  b.gap(8, false); b.c -= 8; b.bridge(8, 0);
  b.seg(16, (s) => { b.check(s + 2); b.box(s + 5, 6, "drum"); b.dev(s + 9); b.dev(s + 12); });
  b.stairs(4, 4, (s, top) => { b.mage(s + 6, top); b.pick("gold", s + 6, top - 4); b.thin(s + 5, top - 3, 3); });
  b.gap(6, false); b.c -= 6; b.bridge(6, 1);
  b.seg(28, (s) => {
    b.dragon(s + 6, 3, 6); b.dragon(s + 16, 4, 6); b.dev(s + 10); b.dev(s + 13); b.dev(s + 22); b.mage(s + 24); b.box(s + 12, 6, "wings"); b.box(s + 14, 6, "heart");
    b.thin(s + 20, 5, 3); b.thin(s + 24, 3, 3); b.pick("green", s + 25, 2);
  });
  b.gap(9, false); b.c -= 9; b.bridge(9, 2);
  b.seg(10, (s) => { b.check(s + 2); b.box(s + 6, 6, "fire"); });
  b.castell(6, "purple");
  b.seg(24, (s) => { b.dev(s + 4); b.dev(s + 7); b.mage(s + 11); b.mage(s + 15); b.dragalio(s + 12, 3, 5); b.bull(s + 19, 1); });
  b.gap(5);
  b.stairs(5, 4, (s, top) => { b.dev(s + 7, top, true); b.dev(s + 9, top, true); b.pick("red", s + 8, top - 4); b.thin(s + 7, top - 3, 3); });
  b.seg(10, (s) => { b.box(s + 3, 6, "heart"); b.box(s + 6, 6, "fire"); b.check(s + 8); b.bull(s + 9, 2); });
  // --- Cova del drac: arena del cap ---
  arena(b, "dragon");
}, { name: "La Cova del Drac", subtitle: "Cap del Drac", blurb: "El gran drac de Mataró guarda la basílica. Fes-lo fora amb foc i tabal!", theme: "fire", par: 220 });

const level5 = () => build(5, 236, 4, (b) => {
  // --- Matinades a la platja: els primers raigs de sol, dragalios i toros ---
  b.seg(22, (s) => { b.box(s + 5, 6, "money"); b.box(s + 7, 6, "fire"); b.box(s + 9, 6, "money"); b.line(s + 12, 8, 4); b.dev(s + 15); b.dev(s + 18); });
  b.gap(4);
  b.seg(14, (s) => { b.dev(s + 4); b.mage(s + 10); b.box(s + 6, 6, "wings"); });
  b.bridge(8, 1);
  b.seg(18, (s) => { b.check(s + 2); b.dev(s + 6); b.dev(s + 9); b.dragalio(s + 10, 3, 4); b.box(s + 13, 6, "heart"); });
  b.stairs(4, 4, (s, top) => { b.dev(s + 6, top, true); b.thin(s + 5, top - 3, 3); b.pick("green", s + 6, top - 4); });
  b.gap(5);
  b.seg(32, (s) => {
    b.dragalio(s + 7, 3, 5); b.bull(s + 15, 1); b.dev(s + 11); b.mage(s + 26); b.box(s + 12, 6, "purple");
    b.thin(s + 18, 5, 3); b.thin(s + 22, 3, 3); b.line(s + 18, 4, 3); b.line(s + 22, 2, 3);
  });
  b.bridge(9, 2);
  b.seg(10, (s) => { b.check(s + 2); b.box(s + 5, 6, "drum"); });
  b.castell(5, "gold");
  b.seg(24, (s) => { b.bull(s + 6, 1); b.dev(s + 10); b.dev(s + 13); b.dragon(s + 17, 3, 4); b.mage(s + 20); b.momerota(s + 22); });
  b.gap(4);
  b.seg(40, (s) => {
    b.dragalio(s + 6, 3, 5); b.dragalio(s + 20, 4, 5); b.momerota(s + 12); b.dev(s + 16); b.dev(s + 26); b.mage(s + 32);
    b.box(s + 14, 6, "heart"); b.box(s + 16, 6, "fire");
    b.thin(s + 24, 5, 3); b.thin(s + 28, 3, 3); b.thin(s + 32, 1, 3); b.pick("red", s + 33, 0); b.line(s + 24, 4, 3);
  });
  finish(b);
}, { name: "Matinades a la Platja", subtitle: "Alba de festa", blurb: "Surt el sol a la platja i les matinades despullen els dragalios i els toros de foc.", theme: "dawn", par: 210 });

const level6 = () => build(6, 281, 5, (b) => {
  // --- Fogonades de Santa Maria: foc per tot arreu ---
  b.seg(18, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "money"); b.dev(s + 11); b.dev(s + 14); });
  b.gap(5);
  b.seg(14, (s) => { b.momerota(s + 6); b.mage(s + 11); });
  b.bridge(8, 0);
  b.seg(18, (s) => { b.check(s + 2); b.box(s + 5, 6, "wings"); b.dragalio(s + 8, 3, 5); b.dev(s + 11); b.dev(s + 14); });
  b.stairs(4, 4, (s, top) => { b.mage(s + 6, top); b.thin(s + 5, top - 3, 3); b.pick("gold", s + 6, top - 4); });
  b.gap(5);
  b.seg(34, (s) => {
    b.dragon(s + 6, 3, 6); b.dragon(s + 20, 4, 5); b.bull(s + 12, 2); b.dev(s + 16); b.dev(s + 24); b.mage(s + 30); b.box(s + 14, 6, "heart");
    b.thin(s + 22, 5, 3); b.thin(s + 26, 3, 3); b.pick("green", s + 27, 2); b.line(s + 22, 4, 3);
  });
  b.bridge(9, 1);
  b.seg(12, (s) => { b.check(s + 2); b.box(s + 6, 6, "drum"); b.dev(s + 9); });
  b.castell(6, "purple");
  b.seg(26, (s) => { b.dragalio(s + 5, 3, 5); b.dragalio(s + 15, 3, 5); b.momerota(s + 10); b.momeroteta(s + 20); b.mage(s + 24); });
  b.gap(5);
  b.seg(14, (s) => { b.box(s + 5, 6, "fire"); b.dev(s + 8); b.dev(s + 11); });
  b.bridge(10, 2);
  b.stairs(5, 4, (s, top) => { b.dev(s + 6, top, true); b.dev(s + 8, top, true); b.bull(s + 4, 1); });
  b.seg(42, (s) => {
    b.dragon(s + 6, 3, 5); b.dragalio(s + 14, 3, 5); b.dragon(s + 24, 4, 5); b.momeroteta(s + 18); b.dev(s + 10); b.dev(s + 21); b.mage(s + 28); b.mage(s + 35);
    b.box(s + 16, 6, "heart"); b.thin(s + 28, 5, 3); b.thin(s + 32, 3, 3); b.thin(s + 36, 1, 3); b.pick("red", s + 37, 0); b.line(s + 28, 4, 3);
  });
  finish(b);
}, { name: "Fogonades de Santa Maria", subtitle: "Cel de brases", blurb: "Pluja de guspires i toros de foc. Aguanta el ritme de la fogonada!", theme: "ember", par: 240 });

const level7 = () => build(7, 260, 5, (b) => {
  // --- Gener gelat: pont llarg i maguis ---
  b.seg(16, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "heart"); b.dev(s + 12); });
  b.gap(4);
  b.seg(14, (s) => { b.mage(s + 4); b.mage(s + 10); b.dev(s + 7); });
  b.bridge(9, 2);
  b.seg(16, (s) => { b.check(s + 2); b.box(s + 5, 6, "purple"); b.dragalio(s + 8, 3, 5); b.dev(s + 12); });
  b.stairs(5, 3, (s, top) => { b.mage(s + 6, top); b.thin(s + 5, top - 3, 3); b.pick("gold", s + 6, top - 4); });
  b.bridge(10, 1);
  b.seg(30, (s) => {
    b.dragalio(s + 6, 3, 6); b.dragon(s + 18, 4, 5); b.momerota(s + 12); b.dev(s + 9); b.dev(s + 22); b.mage(s + 26); b.box(s + 14, 6, "wings");
    b.thin(s + 20, 6, 3); b.thin(s + 24, 4, 3); b.pick("green", s + 25, 3); b.line(s + 20, 5, 3);
  });
  b.gap(5);
  b.seg(12, (s) => { b.check(s + 2); b.box(s + 6, 6, "drum"); b.mage(s + 9); });
  b.castell(6, "red");
  b.seg(24, (s) => { b.momeroteta(s + 6); b.momerota(s + 14); b.dev(s + 10); b.dev(s + 18); b.mage(s + 21); b.box(s + 12, 6, "heart"); });
  b.bridge(10, 2);
  b.seg(10, (s) => { b.box(s + 5, 6, "fire"); b.dev(s + 8); });
  b.bridge(8, 0);
  b.seg(44, (s) => {
    b.dragalio(s + 6, 3, 5); b.dragalio(s + 18, 3, 5); b.dragon(s + 30, 4, 5); b.momeroteta(s + 12); b.dev(s + 9); b.dev(s + 24); b.mage(s + 28); b.mage(s + 38);
    b.box(s + 22, 6, "heart"); b.thin(s + 30, 5, 3); b.thin(s + 34, 3, 3); b.thin(s + 38, 1, 3); b.pick("gold", s + 39, 0); b.line(s + 30, 4, 3);
  });
  finish(b);
}, { name: "Gener Gelat", subtitle: "Nit d'hivern", blurb: "El fred pica i els mags no perden el temps. Pons llargs i molta alçada.", theme: "snow", par: 250 });

const level8 = () => build(8, 216, 6, (b) => {
  b.seg(14, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "purple"); b.dev(s + 11); });
  b.gap(5);
  b.seg(12, (s) => { b.momerota(s + 5); b.mage(s + 10); });
  b.bridge(8, 0);
  b.seg(16, (s) => { b.check(s + 2); b.box(s + 5, 6, "drum"); b.dragalio(s + 8, 3, 5); b.dev(s + 12); });
  b.stairs(4, 4, (s, top) => { b.mage(s + 6, top); b.thin(s + 5, top - 3, 3); b.pick("gold", s + 6, top - 4); });
  b.bridge(9, 2);
  b.seg(28, (s) => {
    b.dragon(s + 6, 3, 6); b.dragalio(s + 16, 4, 5); b.bull(s + 11, 2); b.dev(s + 9); b.dev(s + 22); b.mage(s + 25); b.box(s + 13, 6, "wings"); b.box(s + 15, 6, "heart");
    b.thin(s + 20, 5, 3); b.thin(s + 24, 3, 3); b.pick("green", s + 25, 2);
  });
  b.bridge(9, 1);
  b.seg(10, (s) => { b.check(s + 2); b.box(s + 6, 6, "fire"); });
  b.castell(6, "red");
  b.seg(22, (s) => { b.momerota(s + 5); b.momeroteta(s + 14); b.dev(s + 9); b.mage(s + 12); b.dragalio(s + 12, 3, 4); b.box(s + 18, 6, "heart"); });
  b.check(b.c - 2);
  // --- Cova de la Momerota ---
  arena(b, "momerota");
}, { name: "La Cova de la Momerota", subtitle: "Cap del Toro", blurb: "La Momerota guarda la cova entre guspires i coets. Dóna-li una lliçó!", theme: "cave", par: 230 });

const level9 = () => build(9, 233, 6, (b) => {
  b.seg(14, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "wings"); b.dev(s + 11); });
  b.gap(5);
  b.seg(14, (s) => { b.mage(s + 4); b.momeroteta(s + 9); b.dev(s + 12); });
  b.bridge(9, 2);
  b.seg(18, (s) => { b.check(s + 2); b.box(s + 5, 6, "purple"); b.dragon(s + 9, 3, 5); b.dragalio(s + 14, 4, 4); b.dev(s + 11); });
  b.stairs(5, 4, (s, top) => { b.dev(s + 7, top, true); b.dev(s + 9, top, true); b.thin(s + 6, top - 3, 3); b.pick("gold", s + 7, top - 4); });
  b.bridge(10, 1);
  b.seg(32, (s) => {
    b.dragalio(s + 6, 3, 6); b.dragalio(s + 18, 3, 6); b.dragon(s + 26, 4, 5); b.momerota(s + 12); b.momeroteta(s + 22); b.mage(s + 9); b.mage(s + 29); b.box(s + 14, 6, "heart"); b.box(s + 16, 6, "drum");
    b.thin(s + 20, 5, 3); b.thin(s + 24, 3, 3); b.pick("green", s + 25, 2);
  });
  b.bridge(10, 2);
  b.seg(12, (s) => { b.check(s + 2); b.box(s + 6, 6, "fire"); b.box(s + 8, 6, "heart"); });
  b.castell(6, "red");
  b.seg(24, (s) => { b.dragon(s + 6, 3, 5); b.dragon(s + 16, 3, 5); b.momeroteta(s + 11); b.dev(s + 9); b.dev(s + 20); b.mage(s + 22); });
  b.check(b.c - 2);
  // --- Castell de la Momeroteta: cap final ---
  arena(b, "momeroteta");
}, { name: "El Castell de la Momeroteta", subtitle: "Cap final", blurb: "La reina de la festa t'espera al castell. Un últim cop de gralla i tabal!", theme: "royal", par: 240 });

const level10 = () => build(10, 220, 6, (b) => {
  b.seg(16, (s) => { b.box(s + 5, 6, "fire"); b.box(s + 7, 6, "wings"); b.diablesa(s + 13); });
  b.gap(5);
  b.seg(18, (s) => { b.aliga(s + 9, 4); b.diablesa(s + 14); });
  b.bridge(9, 1);
  b.seg(20, (s) => { b.check(s + 2); b.box(s + 6, 6, "heart"); b.diablesa(s + 10); b.diablesa(s + 16); b.aliga(s + 14, 3); });
  b.stairs(5, 4, (s, top) => { b.thin(s + 5, top - 3, 3); b.pick("gold", s + 6, top - 4); });
  b.bridge(10, 2);
  b.seg(30, (s) => { b.check(s + 2); b.aliga(s + 8, 3); b.aliga(s + 20, 4); b.diablesa(s + 14); b.diablesa(s + 25); b.box(s + 12, 6, "drum"); b.box(s + 18, 6, "heart"); });
  b.castell(6, "red");
  b.check(b.c - 2);
  arena(b, "aliga");
}, { name: "Cim de l'Àliga", subtitle: "Cap suprem", blurb: "Vent, llamps i diablesses. L'Àliga t'espera al cim.", theme: "cim", par: 260 });

export const LEVELS: LevelDef[] = [];
export function getLevel(index: number): LevelDef {
  if (!LEVELS[index]) LEVELS[index] = [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10][index]();
  return LEVELS[index];
}
/** Nivel limpio (tiles frescos) para cada partida; las cajas se modifican durante el juego. */
export function freshLevel(index: number): LevelDef { delete LEVELS[index]; return getLevel(index); }
export const LEVEL_COUNT = 10;
export const LEVEL_META = [
  { name: "Carrers de Mataró", subtitle: "Matí a la Riera", theme: "day" as ThemeId, stars: 3 },
  { name: "Capvespre al Passeig", subtitle: "Cel de foc", theme: "sunset" as ThemeId, stars: 3 },
  { name: "Nit de Foc i Tabals", subtitle: "Correfoc", theme: "night" as ThemeId, stars: 3 },
  { name: "La Cova del Drac", subtitle: "Cap del Drac", theme: "fire" as ThemeId, stars: 3 },
  { name: "Matinades a la Platja", subtitle: "Alba de festa", theme: "dawn" as ThemeId, stars: 3 },
  { name: "Fogonades de Santa Maria", subtitle: "Cel de brases", theme: "ember" as ThemeId, stars: 3 },
  { name: "Gener Gelat", subtitle: "Nit d'hivern", theme: "snow" as ThemeId, stars: 3 },
  { name: "La Cova de la Momerota", subtitle: "Cap del Toro", theme: "cave" as ThemeId, stars: 3 },
  { name: "El Castell de la Momeroteta", subtitle: "Cap final", theme: "royal" as ThemeId, stars: 3 },
  { name: "Cim de l'Àliga", subtitle: "Cap suprem", theme: "cim" as ThemeId, stars: 3 },
];
