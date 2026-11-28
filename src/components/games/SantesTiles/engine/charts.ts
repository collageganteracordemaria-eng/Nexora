import type { SantesSong } from "@/types/santes-tiles";
import type { SpeedKey } from "../storage/storage";

/**
 * Generador de gráficos (charts) de Santes Tiles.
 *
 * - x1: usa el gráfico original de la canción (fácil/normal = notesEasy, difícil = notesHard)
 *   y le añade teclas largas (hold).
 * - x2..x5: se construye un gráfico PROPIO para cada velocidad, con la misma base que x1
 *   (mismos compases/carriles) pero con más notas, acordes y teclas largas. La densidad se
 *   controla en SEGUNDOS REALES, así que ninguna canción puede volverse imposible
 *   aunque su duración en songs.ts sea incorrecta (por ejemplo L'Amigó).
 *
 * Formato de cada nota: [tiempo en segundos, carril 0-3, duración de la tecla larga (0 = normal)].
 */
export type ChartNote = [number, number, number];

interface TierConfig {
  /** Separación mínima (s reales) entre dos notas consecutivas. */
  gap: number;
  /** Cada cuántas notas se intenta meter un acorde (0 = nunca). */
  chordEvery: number;
  /** Cada cuántas notas se intenta meter una tecla larga. */
  holdEvery: number;
  holdMin: number;
  holdMax: number;
  /** Si es true se pueden tocar otros carriles mientras se mantiene una tecla larga. */
  overlap: boolean;
}

const TIERS: Record<number, TierConfig> = {
  1: { gap: 0, chordEvery: 0, holdEvery: 14, holdMin: 0.8, holdMax: 1.3, overlap: false },
  2: { gap: 0.26, chordEvery: 12, holdEvery: 12, holdMin: 0.65, holdMax: 1.2, overlap: false },
  3: { gap: 0.22, chordEvery: 9, holdEvery: 10, holdMin: 0.6, holdMax: 1.1, overlap: true },
  4: { gap: 0.19, chordEvery: 7, holdEvery: 9, holdMin: 0.55, holdMax: 1.0, overlap: true },
  5: { gap: 0.17, chordEvery: 5, holdEvery: 8, holdMin: 0.5, holdMax: 0.9, overlap: true },
};

interface DiffConfig {
  gapMul: number;
  chordMul: number; // 0 = sin acordes
  holdMul: number;
}

const DIFFS: Record<SpeedKey, DiffConfig> = {
  easy: { gapMul: 1.25, chordMul: 2, holdMul: 1.5 },
  normal: { gapMul: 1, chordMul: 1, holdMul: 1 },
  hard: { gapMul: 0.9, chordMul: 0.8, holdMul: 0.75 },
};

const MIN_START = 1.1; // primera nota: da tiempo a reaccionar
const HOLD_FIRST_AT = 3; // la primera tecla larga no sale antes de este segundo
const CHORD_WINDOW = 0.03;

interface Cand {
  t: number;
  lane: number;
  base: boolean;
}

interface OutNote {
  t: number;
  lane: number;
  chord: boolean;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Generador pseudoaleatorio determinista: la misma canción/velocidad/dificultad
// siempre produce exactamente el mismo gráfico.
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function byTime<T extends { t: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.t - b.t);
}

function markChords(list: OutNote[]): OutNote[] {
  for (let i = 0; i < list.length; i++) {
    const prev = list[i - 1];
    const next = list[i + 1];
    if ((prev && list[i].t - prev.t < CHORD_WINDOW) || (next && next.t - list[i].t < CHORD_WINDOW)) {
      list[i].chord = true;
    }
  }
  return list;
}

/**
 * Factor de escala entre el tiempo del gráfico original (x1) y el audio de la velocidad.
 * Prioriza las duraciones REALES medidas en el navegador; si no se pueden medir usa los datos
 * de songs.ts, y como último recurso 1/multiplicador.
 */
export function resolveTimeScale(
  song: SantesSong,
  multiplier: number,
  tierAudioDuration: number | null,
  baseAudioDuration: number | null,
): number {
  const valid = (r: number) => Number.isFinite(r) && r > 0.08 && r < 1.25;
  if (tierAudioDuration && baseAudioDuration) {
    const r = tierAudioDuration / baseAudioDuration;
    if (valid(r)) return r;
  }
  const lastNote = song.notesEasy.reduce((max, n) => Math.max(max, n[0]), 0);
  // song.duration solo es fiable si no es absurdamente mayor que la última nota
  // (L'Amigó tiene duration: 400 pero su gráfico acaba en el segundo 45).
  if (tierAudioDuration && song.duration > 0 && song.duration <= lastNote * 2.5) {
    const r = tierAudioDuration / song.duration;
    if (valid(r)) return r;
  }
  return 1 / Math.max(1, multiplier);
}

function selectTierNotes(song: SantesSong, cfg: TierConfig, diff: DiffConfig, timeScale: number, rng: () => number): OutNote[] {
  const base: Cand[] = byTime(song.notesEasy.map(([t, lane]) => ({ t: t * timeScale, lane, base: true })));
  const baseTimes = base.map((b) => b.t);

  // Notas "extra" del gráfico difícil, que no coincidan con una nota base.
  const extras: Cand[] = [];
  let bi = 0;
  for (const [t0, lane] of song.notesHard) {
    const t = t0 * timeScale;
    while (bi < baseTimes.length - 1 && baseTimes[bi] < t - 0.05) bi++;
    const nearBase = baseTimes.length > 0 && Math.abs(baseTimes[bi] - t) < 0.05;
    if (!nearBase) extras.push({ t, lane, base: false });
  }

  const cands = byTime([...base, ...extras]).filter((c) => c.t >= MIN_START);

  // Selección voraz con separación mínima en segundos REALES. Si hay una nota base
  // justo al lado se prefiere a una extra: así se mantiene el "aire" de x1.
  const gap = cfg.gap * diff.gapMul;
  const selected: Cand[] = [];
  let last = -Infinity;
  let i = 0;
  while (i < cands.length) {
    const earliest = Math.max(MIN_START, last + gap);
    while (i < cands.length && cands[i].t < earliest) i++;
    if (i >= cands.length) break;
    const limit = cands[i].t + 0.09;
    let pick = i;
    for (let j = i; j < cands.length && cands[j].t <= limit; j++) {
      if (cands[j].base) {
        pick = j;
        break;
      }
    }
    selected.push(cands[pick]);
    last = cands[pick].t;
    i = pick + 1;
  }

  // Carriles: las notas base conservan su carril original; las extra (o las que repetirían
  // carril demasiado rápido) usan el carril menos reciente, lo que da escaleras y trinos.
  const lastUse = [-99, -99, -99, -99];
  let prevLane = -1;
  let prevT = -99;
  const out: OutNote[] = [];
  for (const s of selected) {
    let lane = s.lane;
    const needAlt = !s.base || (lane === prevLane && s.t - prevT < 0.45);
    if (needAlt) {
      const order = [0, 1, 2, 3].filter((l) => l !== prevLane).sort((a, b) => lastUse[a] - lastUse[b]);
      lane = order[rng() < 0.65 ? 0 : 1];
    }
    lastUse[lane] = s.t;
    prevLane = lane;
    prevT = s.t;
    out.push({ t: s.t, lane, chord: false });
  }

  // Acordes (dos teclas a la vez) sobre notas base, nunca pegados a otro acorde.
  const chordEvery = diff.chordMul > 0 && !(cfg.chordEvery === 12 && diff === DIFFS.easy) ? Math.round(cfg.chordEvery * diff.chordMul) : 0;
  if (chordEvery > 0) {
    const partners: OutNote[] = [];
    let since = 0;
    let lastChordT = -99;
    for (let k = 0; k < out.length; k++) {
      since++;
      if (since < chordEvery || !selected[k].base || out[k].t - lastChordT < 1.0) continue;
      const used = [out[k].lane];
      if (out[k - 1]) used.push(out[k - 1].lane);
      if (out[k + 1]) used.push(out[k + 1].lane);
      const free = [0, 1, 2, 3].filter((l) => !used.includes(l));
      if (free.length === 0) continue;
      const opposite = (out[k].lane + 2) % 4;
      const partner = free.includes(opposite) ? opposite : free[Math.floor(rng() * free.length)];
      out[k].chord = true;
      partners.push({ t: out[k].t, lane: partner, chord: true });
      since = 0;
      lastChordT = out[k].t;
    }
    return byTime([...out, ...partners]);
  }
  return out;
}

/**
 * Convierte algunas notas en teclas largas. Una tecla larga SUSTITUYE a las notas que
 * caerían mientras está sujeta (como en Piano Tiles), así que nunca queda una nota
 * imposible debajo de una tecla larga.
 */
function applyHolds(notes: OutNote[], cfg: TierConfig, diff: DiffConfig, rng: () => number): ChartNote[] {
  const holdEvery = Math.max(4, Math.round(cfg.holdEvery * diff.holdMul));
  const removed = new Set<number>();
  const out: ChartNote[] = [];
  let since = 0;

  for (let i = 0; i < notes.length; i++) {
    if (removed.has(i)) continue;
    const n = notes[i];
    since++;

    const canHold = since >= holdEvery && n.t >= HOLD_FIRST_AT && !n.chord;
    if (!canHold) {
      out.push([n.t, n.lane, 0]);
      continue;
    }

    const dur = cfg.holdMin + rng() * (cfg.holdMax - cfg.holdMin);
    const end = n.t + dur;
    for (let j = i + 1; j < notes.length && notes[j].t <= end + 0.14; j++) {
      const o = notes[j];
      // Con overlap se pueden tocar OTROS carriles mientras se mantiene la tecla larga.
      if (cfg.overlap && o.lane !== n.lane && o.t <= end) continue;
      removed.add(j);
    }
    out.push([n.t, n.lane, dur]);
    since = 0;
  }

  return out.map(([t, lane, d]) => [Number(t.toFixed(3)), lane, Number(d.toFixed(3))] as ChartNote);
}

export function buildChart(song: SantesSong, multiplier: number, difficulty: SpeedKey, timeScale = 1): ChartNote[] {
  const m = Math.max(1, Math.min(5, Math.round(multiplier)));
  const cfg = TIERS[m];
  const diff = DIFFS[difficulty] ?? DIFFS.normal;
  const rng = makeRng(hashString(`${song.id}|${m}|${difficulty}`));

  let notes: OutNote[];
  if (m === 1) {
    const source = difficulty === "hard" ? song.notesHard : song.notesEasy;
    notes = markChords(byTime(source.map(([t, lane]) => ({ t, lane, chord: false }))));
  } else {
    notes = selectTierNotes(song, cfg, diff, timeScale, rng);
  }
  return applyHolds(notes, cfg, diff, rng);
}