import type { SantesSong } from "@/types/santes-tiles";
import type { SpeedKey } from "../storage/storage";
import { DEFAULT_SPEEDS } from "../storage/storage";
import { buildChart, resolveTimeScale } from "./charts";

export interface EngineResult {
  song: SantesSong;
  isEx: boolean;
  playbackMultiplier: number;
  completed: boolean;
  score: number;
  maxCombo: number;
  hitCount: number;
  missCount: number;
  perfectCount: number;
  greatCount: number;
  totalNotes: number;
}

interface EngineNote {
  time: number;
  lane: number;
  /** Duración de la tecla larga en segundos (0 = nota normal). */
  duration: number;
  hit: boolean;
  missed: boolean;
  /** true mientras el jugador mantiene pulsada una tecla larga. */
  holding: boolean;
  lastTick: number;
  y: number;
}

export interface EngineUI {
  canvas: HTMLCanvasElement;
  audio: HTMLAudioElement | null;
  video: HTMLVideoElement | null;
  scoreEl: HTMLElement | null;
  comboEl: HTMLElement | null;
  livesEl: HTMLElement | null;
  accEl: HTMLElement | null;
  progressFillEl: HTMLElement | null;
  laneEls: (HTMLElement | null)[];
  feedbackHost: HTMLElement | null;
}

export const LANE_COLORS = ['#e8002d', '#1a8fff', '#00cc55', '#ff8800'];
export const LANE_COLORS_A = [
  'rgba(232,0,45,0.14)',
  'rgba(26,143,255,0.14)',
  'rgba(0,204,85,0.14)',
  'rgba(255,136,0,0.14)',
];

const AUDIO_READY_TIMEOUT_MS = 6000;
const PROBE_TIMEOUT_MS = 2500;
const START_GRACE_MS = 600;
// Si entre dos frames pasa más tiempo real del esperado (pestaña en
// segundo plano, CPU saturada, sistema suspendido un instante...), lo
// tratamos como una interrupción, no como fallos reales del jugador.
const STALL_THRESHOLD_MS = 700;
// Margen (segundos) para soltar una tecla larga un poco antes del final.
const HOLD_RELEASE_TOLERANCE = 0.2;
// Puntos por segundo mientras se mantiene una tecla larga.
const HOLD_POINTS_PER_SEC = 120;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export class SantesTilesEngine {
  private ui: EngineUI;
  private ctx: CanvasRenderingContext2D;
  private song!: SantesSong;
  private isEx = false;
  private difficulty: SpeedKey = 'normal';
  private notes: EngineNote[] = [];
  private activeNotes: EngineNote[] = [];
  private noteIdx = 0;
  private running = false;
  private paused = false;
  private t0 = 0;
  private pausedAt = 0;
  private speed = DEFAULT_SPEEDS.normal;
  private playbackMultiplier = 1;
  private chartDuration = 0;
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private lives = 0;
  private hitCount = 0;
  private missCount = 0;
  private perfectCount = 0;
  private greatCount = 0;
  private totalNotes = 0;
  private animId: number | null = null;
  private gameOverPending = false;
  private finished = false;
  private startedAt = 0;
  private lastFrameAt = 0;
  private lastHoldHudAt = 0;
  private runId = 0;
  private theme = 'default';
  private audioReadyTimer: ReturnType<typeof setTimeout> | null = null;
  private onEnd: (result: EngineResult) => void;
  private onError?: (message: string) => void;
  private onPauseChange?: (paused: boolean) => void;
  private visibilityHandler = () => {
    if (typeof document === 'undefined') return;
    if (document.hidden && this.running && !this.paused) {
      this.pause();
    }
  };

  constructor(
    ui: EngineUI,
    onEnd: (result: EngineResult) => void,
    onError?: (message: string) => void,
    onPauseChange?: (paused: boolean) => void
  ) {
    this.ui = ui;
    const ctx = ui.canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');
    this.ctx = ctx;
    this.onEnd = onEnd;
    this.onError = onError;
    this.onPauseChange = onPauseChange;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.visibilityHandler);
    }
  }

  resize(): boolean {
    const area = this.ui.canvas.parentElement;
    if (!area) return false;
    const w = area.clientWidth;
    const h = area.clientHeight;
    if (w > 0 && h > 0) {
      this.ui.canvas.width = w;
      this.ui.canvas.height = h;
      return true;
    }
    return false;
  }

  private getHitY() {
    return this.ui.canvas.height - 40;
  }

  private hitZoneHalf() {
    return typeof window !== 'undefined' && window.innerWidth <= 768 ? 75 : 55;
  }

  private noteHeight() {
    return typeof window !== 'undefined' && window.innerWidth <= 768 ? 180 : 50;
  }

  /** Mide la duración real de un audio (solo metadatos) para sincronizar el gráfico. */
  private probeDuration(src: string): Promise<number | null> {
    return new Promise((resolve) => {
      let settled = false;
      const probe = new Audio();
      const done = (value: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        probe.removeAttribute('src');
        try { probe.load(); } catch {}
        resolve(value !== null && Number.isFinite(value) && value > 0 ? value : null);
      };
      const timer = setTimeout(() => done(null), PROBE_TIMEOUT_MS);
      probe.preload = 'metadata';
      probe.addEventListener('loadedmetadata', () => done(probe.duration), { once: true });
      probe.addEventListener('error', () => done(null), { once: true });
      probe.src = src;
    });
  }

  start(song: SantesSong, isEx: boolean, speedKey: SpeedKey, playbackSpeed = 1) {
    this.stop();
    const runId = ++this.runId;
    this.finished = false;
    this.song = song;
    this.isEx = isEx;
    this.difficulty = speedKey;
    this.speed = DEFAULT_SPEEDS[speedKey] ?? DEFAULT_SPEEDS.normal;
    this.playbackMultiplier = Math.max(1, Math.min(5, Math.round(playbackSpeed)));
    this.theme = typeof window !== 'undefined' ? window.localStorage.getItem('santes_theme') || 'default' : 'default';

    const multiplier = this.playbackMultiplier;

    this.notes = [];
    this.activeNotes = [];
    this.noteIdx = 0;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.lives = song.vidas;
    this.hitCount = 0;
    this.missCount = 0;
    this.perfectCount = 0;
    this.greatCount = 0;
    this.totalNotes = 0;
    this.gameOverPending = false;

    this.updateHUDStatic();

    if (this.ui.video) {
      this.ui.video.pause();
      this.ui.video.removeAttribute('src');
      this.ui.video.load();
      if (song.videoSrc) {
        this.ui.video.src = song.videoSrc;
        this.ui.video.muted = true;
        this.ui.video.loop = true;
        this.ui.video.playsInline = true;
        this.ui.video.load();
        this.ui.video.play().catch(() => {});
      }
    }

    // Use the dedicated mix for each unlocked speed tier. If a song does not
    // have that export, fall back to its master recording at the requested rate.
    const dedicatedAudio = multiplier === 1
      ? song.audioSrc
      : multiplier === 2
        ? song.audioSrcEx
        : multiplier === 3
          ? song.audioSrcX3
          : multiplier === 4
            ? song.audioSrcX4
            : song.audioSrcX5;
    const audioSrc = dedicatedAudio || song.audioSrc;
    const usePlaybackRate = dedicatedAudio ? 1 : multiplier;

    if (audioSrc) {
      const aud = new Audio(audioSrc);
      aud.preload = 'auto';
      aud.volume = 1.0;
      aud.playbackRate = usePlaybackRate;
      aud.preservesPitch = false;
      this.ui.audio = aud;

      // Duración real del audio normal (x1): sirve para alinear el gráfico de x2..x5.
      const baseProbe: Promise<number | null> = multiplier > 1 && dedicatedAudio && song.audioSrc
        ? this.probeDuration(song.audioSrc)
        : Promise.resolve(null);

      let begun = false;
      const begin = async () => {
        if (begun) return;
        begun = true;
        if (this.audioReadyTimer) {
          clearTimeout(this.audioReadyTimer);
          this.audioReadyTimer = null;
        }
        const baseDuration = await baseProbe;
        if (runId !== this.runId) return;
        const current = this.ui.audio;
        const tierDuration = current && Number.isFinite(current.duration) && current.duration > 0 ? current.duration : null;
        this.prepareChart(tierDuration, baseDuration);
        if (current) {
          // Reinicia el audio justo cuando el gráfico está listo para que
          // música y notas empiecen alineadas.
          try { current.pause(); current.currentTime = 0; } catch {}
          current.play().catch((err) => {
            if (err && (err as DOMException).name === 'NotAllowedError' && runId === this.runId) {
              this.ui.audio = null;
              this.onError?.('El navegador ha bloqueado el audio. Jugando sin música.');
            }
          });
        }
        this.beginLoop();
      };

      aud.addEventListener('error', () => {
        this.ui.audio = null;
        this.onError?.('No se pudo cargar el audio de la canción. Jugando sin música.');
        void begin();
      });

      aud.addEventListener('waiting', () => {
        this.lastFrameAt = 0;
      });

      aud.addEventListener('canplay', () => { void begin(); }, { once: true });

      // Se llama a play() ya para forzar la carga en móviles; se reinicia en begin().
      aud.play().catch(() => {});

      this.audioReadyTimer = setTimeout(() => {
        if (!begun) {
          this.onError?.('La canción está tardando demasiado en cargar. Jugando sin música.');
          this.ui.audio = null;
          void begin();
        }
      }, AUDIO_READY_TIMEOUT_MS);

      if (aud.readyState >= 3) void begin();
    } else {
      this.prepareChart(null, null);
      this.beginLoop();
    }
  }

  /** Construye las notas (y teclas largas) de esta partida. */
  private prepareChart(tierDuration: number | null, baseDuration: number | null) {
    const multiplier = this.playbackMultiplier;
    const timeScale = multiplier > 1 ? resolveTimeScale(this.song, multiplier, tierDuration, baseDuration) : 1;
    const difficulty: SpeedKey = this.isEx ? 'hard' : this.difficulty;
    const chart = buildChart(this.song, multiplier, difficulty, timeScale);
    this.chartDuration = tierDuration || this.song.duration * timeScale;

    // Una nota del mismo carril no puede empezar antes de que acabe la anterior
    // (o antes de una separación mínima), porque sería imposible de tocar.
    const MIN_GAP_SECONDS = multiplier > 1 ? 0.08 : 0.12;
    const lastEndByLane: Record<number, number> = {};
    const notes: EngineNote[] = [];
    for (const [time, lane, duration] of [...chart].sort((a, b) => a[0] - b[0])) {
      const previousEnd = lastEndByLane[lane];
      if (previousEnd !== undefined && time < previousEnd + MIN_GAP_SECONDS) continue;
      lastEndByLane[lane] = time + duration;
      notes.push({ time, lane, duration, hit: false, missed: false, holding: false, lastTick: 0, y: -999 });
    }
    this.notes = notes;
    this.activeNotes = [];
    this.noteIdx = 0;
    this.totalNotes = notes.length;
  }

  private beginLoop() {
    this.t0 = performance.now();
    this.startedAt = performance.now();
    this.lastFrameAt = 0;
    this.running = true;
    this.paused = false;
    this.animId = requestAnimationFrame(this.loop);
  }

  private getTime() {
    if (this.ui.audio) return this.ui.audio.currentTime;
    return (performance.now() - this.t0) / 1000;
  }

  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    this.ui.audio?.pause();
    this.ui.video?.pause();
    this.pausedAt = performance.now();
    // Las teclas largas que estaban sujetas se dan por buenas al pausar
    // (no se castiga al jugador por pausar ni por soltar la tecla en la pausa).
    for (const n of this.activeNotes) {
      if (n.holding) {
        n.holding = false;
        this.hitCount++;
      }
    }
    this.updateHUD();
    this.onPauseChange?.(true);
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.ui.audio?.play().catch(() => {});
    this.ui.video?.play().catch(() => {});
    this.t0 += performance.now() - this.pausedAt;
    // Al reanudar, concede un margen de gracia nuevo y resetea la
    // detección de stall, igual que al arrancar la partida.
    this.startedAt = performance.now();
    this.lastFrameAt = 0;
    this.running = true;
    this.animId = requestAnimationFrame(this.loop);
    this.onPauseChange?.(false);
  }

  togglePause() {
    if (this.paused) this.resume();
    else this.pause();
  }

  isPaused() {
    return this.paused;
  }

  stop() {
    this.runId++;
    this.running = false;
    this.paused = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    if (this.audioReadyTimer) {
      clearTimeout(this.audioReadyTimer);
      this.audioReadyTimer = null;
    }
    if (this.ui.audio) {
      try { this.ui.audio.pause(); } catch {}
      this.ui.audio = null;
    }
    this.ui.video?.pause();
  }

  destroy() {
    this.stop();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
    }
  }

  tapLane(lane: number) {
    if (!this.running) return;

    // IMPORTANT: judge the hit from the song time, not from n.y.
    // n.y is only the position drawn on the previous animation frame and
    // can therefore be stale by several milliseconds.
    const t = this.getTime();
    const half = this.hitZoneHalf();

    let best: EngineNote | null = null;
    let bestAbsDelta = Infinity;

    // Convert the visual hit-zone size into seconds.
    // currentTime runs at playbackRate, so scale the media-time window
    // to keep a forgiving ~real-time hit window at every tempo.
    const hitWindow = ((half + 45) / this.speed) * Math.sqrt(this.playbackMultiplier);

    for (const n of this.activeNotes) {
      if (n.hit || n.missed || n.lane !== lane) continue;
      const absDelta = Math.abs(n.time - t);
      if (absDelta > hitWindow) continue;
      // If there are two notes in the same lane, hit the one whose
      // scheduled time is closest to the actual key press.
      if (absDelta < bestAbsDelta) {
        bestAbsDelta = absDelta;
        best = n;
      }
    }

    if (!best) {
      this.flashLane(lane, 'miss');
      return;
    }

    // Resolve the note immediately. From this point on it can NEVER be
    // processed by the miss detector.
    best.hit = true;
    const isHold = best.duration > 0;
    if (isHold) {
      // Tecla larga: empieza a "sujetarse". Cuenta como acierto al completarla.
      best.holding = true;
      best.lastTick = t;
    } else {
      this.hitCount++;
    }
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    const dist = bestAbsDelta * this.speed;
    const pts =
      dist < half * 0.55 ? 300 :
      dist < half * 0.9 ? 200 : 100;

    if (pts === 300) this.perfectCount++;
    else if (pts >= 200) this.greatCount++;

    this.score += pts * Math.min(this.combo, 10);

    const label = pts === 300 ? 'PERFECT' : pts === 200 ? 'GREAT' : 'OK';
    const color =
      pts === 300 ? '#f5e0a0' :
      pts === 200 ? '#6ae0ff' : '#ffffff';

    this.showFeedback(lane, isHold ? 'MANTÉN' : label, isHold ? '#ffd34d' : color);
    this.flashLane(lane, 'hit');
    this.updateHUD();
  }

  releaseLane(lane: number) {
    if (!this.running) return;
    const t = this.getTime();
    for (const n of this.activeNotes) {
      if (n.lane !== lane || !n.holding) continue;
      const end = n.time + n.duration;
      if (t >= end - HOLD_RELEASE_TOLERANCE) this.completeHold(n);
      else this.failHold(n);
      if (this.gameOverPending) return;
    }
  }

  /** Suelta todas las teclas largas (por ejemplo, al perder el foco de la ventana). */
  releaseAll() {
    for (let lane = 0; lane < 4; lane++) this.releaseLane(lane);
  }

  private completeHold(n: EngineNote) {
    n.holding = false;
    this.hitCount++;
    this.score += 200 * Math.min(Math.max(this.combo, 1), 10);
    this.showFeedback(n.lane, 'HOLD!', '#ffd34d');
    this.flashLane(n.lane, 'hit');
    this.updateHUD();
  }

  private failHold(n: EngineNote) {
    // Soltada demasiado pronto: cuenta como fallo y la tecla se queda "fantasma".
    n.holding = false;
    n.missed = true;
    this.showFeedback(n.lane, 'SOLTAT', '#ff5a5a');
    this.loseLife(n.lane);
  }

  private loseLife(lane: number): boolean {
    this.missCount++;
    this.combo = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.updateHUD();
    this.flashLane(lane, 'miss');
    if (this.lives <= 0 && !this.gameOverPending) {
      this.triggerGameOver();
      return true;
    }
    return false;
  }

  private triggerGameOver() {
    this.gameOverPending = true;
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = null;
    this.ui.audio?.pause();
    this.ui.audio = null;
    this.ui.video?.pause();
    setTimeout(() => this.finish(), 400);
  }

  private flashLane(lane: number, type: 'hit' | 'miss') {
    const el = this.ui.laneEls[lane];
    if (!el) return;
    el.classList.add(type === 'hit' ? 'stHit' : 'stMissFlash');
    setTimeout(() => el.classList.remove('stHit', 'stMissFlash'), 130);
  }

  private showFeedback(lane: number, text: string, color: string) {
    const host = this.ui.feedbackHost;
    if (!host) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const gap = isMobile ? 4 : 3;
    const laneW = (this.ui.canvas.width - gap * 3) / 4;
    const lx = lane * (laneW + gap);
    const el = document.createElement('div');
    el.className = 'stFeedback';
    el.style.color = color;
    el.style.left = lx + laneW / 2 - 40 + 'px';
    el.style.top = this.getHitY() - 70 + 'px';
    el.textContent = text;
    host.appendChild(el);
    setTimeout(() => el.remove(), 560);
  }

  private updateHUDStatic() {
    if (this.ui.scoreEl) this.ui.scoreEl.textContent = '0';
    if (this.ui.comboEl) this.ui.comboEl.textContent = '';
    if (this.ui.livesEl) this.ui.livesEl.textContent = '♥'.repeat(this.song.vidas);
    if (this.ui.accEl) this.ui.accEl.textContent = '';
    if (this.ui.progressFillEl) this.ui.progressFillEl.style.width = '0%';
  }

  private updateHUD() {
    if (this.ui.scoreEl) this.ui.scoreEl.textContent = this.score.toLocaleString();
    if (this.ui.comboEl) {
      this.ui.comboEl.textContent = this.combo > 1 ? '×' + this.combo : '';
      this.ui.comboEl.classList.remove('stPop');
      void this.ui.comboEl.offsetWidth;
      if (this.combo > 1) this.ui.comboEl.classList.add('stPop');
    }
    if (this.ui.livesEl) this.ui.livesEl.textContent = '♥'.repeat(Math.max(0, this.lives));
    if (this.ui.accEl) {
      const acc = this.hitCount > 0 ? Math.round((this.hitCount / (this.hitCount + this.missCount)) * 100) : 100;
      this.ui.accEl.textContent = acc + '%';
    }
  }

  private spawnNotes(t: number) {
    const hitY = this.getHitY();
    while (this.noteIdx < this.notes.length) {
      const n = this.notes[this.noteIdx];
      // Una tecla larga entra en pantalla por su cabeza (la parte de abajo).
      if (n.time - hitY / this.speed <= t) {
        this.activeNotes.push(n);
        this.noteIdx++;
      } else break;
    }
  }

  /** Puntos por mantener y finalización automática al llegar al final de la tecla larga. */
  private updateHolds(t: number) {
    let ticked = false;
    for (const n of this.activeNotes) {
      if (!n.holding) continue;
      const end = n.time + n.duration;
      const upTo = Math.min(t, end);
      const dt = upTo - n.lastTick;
      if (dt > 0 && dt < 0.25) {
        this.score += Math.round(dt * HOLD_POINTS_PER_SEC);
        ticked = true;
      }
      n.lastTick = Math.max(n.lastTick, upTo);
      if (t >= end) this.completeHold(n);
    }
    if (ticked) {
      const now = performance.now();
      if (now - this.lastHoldHudAt > 90) {
        this.lastHoldHudAt = now;
        if (this.ui.scoreEl) this.ui.scoreEl.textContent = this.score.toLocaleString();
      }
    }
  }

  private drawHold(
    n: EngineNote,
    t: number,
    lx: number,
    laneW: number,
    hitY: number,
    noteH: number,
    half: number,
    color: string,
  ) {
    const ctx = this.ctx;
    const speed = this.speed;
    const headBottom = hitY - (n.time - t) * speed + noteH / 2;
    const tailTop = hitY - (n.time + n.duration - t) * speed - noteH / 2;
    const ghost = n.missed;
    // Mientras se sujeta, la parte que ya ha pasado la línea se "consume".
    const bottom = n.holding ? Math.min(headBottom, hitY + 6) : headBottom;
    const h = bottom - tailTop;
    if (h < 6) return;

    ctx.save();
    if (ghost) ctx.globalAlpha = 0.28;

    if (n.holding) {
      // Resplandor en la zona de pulsación mientras se mantiene.
      ctx.shadowBlur = 0;
      ctx.fillStyle = color + '66';
      roundRect(ctx, lx, hitY - half, laneW, half * 2, 8);
      ctx.fill();
    }

    ctx.shadowColor = color;
    ctx.shadowBlur = n.holding ? 28 : ghost ? 0 : 14;

    // Cuerpo: degradado, más claro hacia el final para ver dónde hay que soltar.
    const grad = ctx.createLinearGradient(0, tailTop, 0, bottom);
    grad.addColorStop(0, color + 'cc');
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    roundRect(ctx, lx, tailTop, laneW, h, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Carril interior claro: da el aspecto de "tecla larga" de Piano Tiles.
    if (h > 34) {
      ctx.fillStyle = n.holding ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.2)';
      roundRect(ctx, lx + laneW * 0.28, tailTop + 12, laneW * 0.44, h - 24, 8);
      ctx.fill();
    }

    // Marcas de dirección (^) a lo largo del cuerpo.
    if (!ghost) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      const cx = lx + laneW / 2;
      for (let y = bottom - noteH * 0.9; y > tailTop + 24; y -= 46) {
        ctx.beginPath();
        ctx.moveTo(cx - 9, y + 6);
        ctx.lineTo(cx, y - 4);
        ctx.lineTo(cx + 9, y + 6);
        ctx.stroke();
      }
      // Tapa del final: aquí se puede soltar.
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      roundRect(ctx, lx + laneW * 0.15, tailTop + 5, laneW * 0.7, 5, 3);
      ctx.fill();
      // Agarre de la cabeza: aquí se empieza a pulsar.
      if (!n.holding) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRect(ctx, lx + laneW * 0.15, headBottom - 12, laneW * 0.7, 6, 3);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private draw(t: number, skipMissDetection: boolean) {
    const canvas = this.ui.canvas;
    const ctx = this.ctx;
    const W = canvas.width;
    const H = canvas.height;

    if (W === 0 || H === 0) return;

    const hitY = this.getHitY();
    const gap = 8;
    const laneW = (W - gap * 3) / 4;
    const noteH = this.noteHeight();
    const half = this.hitZoneHalf();
    const theme = this.theme;
    const laneColors = theme === "gold" ? ["#d6aa45", "#f0d28b", "#a77b2c", "#fff0b8"] : theme === "forest" ? ["#77b78b", "#3e9168", "#b0d6a2", "#c2e6c9"] : LANE_COLORS;
    const laneColorsA = laneColors.map((color) => `${color}24`);
    const accentLine = theme === "gold" ? "rgba(214,170,69,0.35)" : theme === "forest" ? "rgba(119,183,139,0.35)" : "rgba(200,168,75,0.18)";

    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < 4; i++) {
      const lx = i * (laneW + gap);
      ctx.fillStyle = laneColorsA[i];
      ctx.fillRect(lx, 0, laneW, H);
    }

    for (let i = 0; i < 4; i++) {
      const lx = i * (laneW + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      roundRect(ctx, lx, hitY - half, laneW, half * 2, 6);
      ctx.fill();
      ctx.strokeStyle = accentLine;
      ctx.lineWidth = 1;
      roundRect(ctx, lx, hitY - half, laneW, half * 2, 6);
      ctx.stroke();
    }

    ctx.fillStyle = accentLine;
    ctx.fillRect(0, hitY - 1, W, 2);

    ctx.shadowBlur = 14;
    for (const n of this.activeNotes) {
      const lx = n.lane * (laneW + gap);
      if (n.duration > 0) {
        // Teclas largas: se dibujan mientras estén sin tocar, sujetas o "fantasma" tras fallar.
        if (n.hit && !n.holding) continue;
        this.drawHold(n, t, lx, laneW, hitY, noteH, half, laneColors[n.lane]);
        ctx.shadowBlur = 14;
        continue;
      }
      if (n.hit || n.missed) continue;
      const y = hitY - (n.time - t) * this.speed - noteH / 2;
      n.y = y + noteH / 2;
      ctx.shadowColor = laneColors[n.lane];
      ctx.fillStyle = laneColors[n.lane];
      roundRect(ctx, lx, y, laneW, noteH, 6);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    const withinGrace = performance.now() - this.startedAt < START_GRACE_MS;

    if (!withinGrace && !skipMissDetection) {
      // Misses are judged from the song clock as well. This is deliberately
      // the same timing basis used by tapLane(), so a note cannot be
      // visually hit and then become a miss because the next animation
      // frame moved its y position past the boundary.
      const missWindow = ((half + 45) / this.speed) * Math.sqrt(this.playbackMultiplier);

      for (const n of this.activeNotes) {
        if (n.hit || n.missed) continue;

        if (t > n.time + missWindow) {
          // Resolve exactly once. A previously hit note can never reach here.
          n.missed = true;
          if (this.loseLife(n.lane)) return;
        }
      }
    }

    this.pruneResolvedNotes(t, H, hitY, noteH);
  }

  private pruneResolvedNotes(t: number, H: number, hitY: number, noteH: number) {
    if (this.activeNotes.length === 0) return;
    const keep = this.activeNotes.filter((n) => {
      // Sin resolver o sujetándose: se queda.
      if (!(n.hit && !n.holding) && !n.missed) return true;
      // Tecla larga fallada: se queda como "fantasma" hasta que salga de pantalla.
      if (n.duration > 0 && n.missed) {
        return t < n.time + n.duration + (H - hitY + noteH) / this.speed;
      }
      return false;
    });
    if (keep.length !== this.activeNotes.length) this.activeNotes = keep;
  }

  private loop = () => {
    if (!this.running) return;

    if (this.ui.canvas.width === 0 || this.ui.canvas.height === 0) {
      this.resize();
      this.animId = requestAnimationFrame(this.loop);
      return;
    }

    // Detecta huecos de tiempo real anormalmente grandes entre frames
    // (pestaña en segundo plano, sistema pausado, CPU saturada...) y, si
    // ocurre, salta la detección de fallos solo en este frame de
    // recuperación, en vez de castigar al jugador por algo que no hizo.
    const nowMs = performance.now();
    let skipMissDetection = false;
    if (this.lastFrameAt !== 0 && nowMs - this.lastFrameAt > STALL_THRESHOLD_MS) {
      skipMissDetection = true;
      this.startedAt = nowMs; // también renueva el margen de gracia normal
    }
    this.lastFrameAt = nowMs;

    const t = this.getTime();
    this.spawnNotes(t);
    this.updateHolds(t);
    this.draw(t, skipMissDetection);
    if (!this.running) return;
    if (this.ui.progressFillEl) {
      this.ui.progressFillEl.style.width = Math.min((t / (this.ui.audio?.duration || this.chartDuration || (this.song.duration / this.playbackMultiplier))) * 100, 100) + '%';
    }
    if (this.noteIdx >= this.notes.length && this.activeNotes.every((n) => (n.hit && !n.holding) || n.missed)) {
      this.running = false;
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animId = null;
      this.ui.audio?.pause();
      this.ui.audio = null;
      this.ui.video?.pause();
      setTimeout(() => this.finish(), 300);
      return;
    }
    this.animId = requestAnimationFrame(this.loop);
  };

  private finish() {
    if (this.finished) return;
    this.finished = true;
    this.onEnd({
      song: this.song,
      isEx: this.isEx,
      playbackMultiplier: this.playbackMultiplier,
      completed: !this.gameOverPending,
      score: this.score,
      maxCombo: this.maxCombo,
      hitCount: this.hitCount,
      missCount: this.missCount,
      perfectCount: this.perfectCount,
      greatCount: this.greatCount,
      totalNotes: this.totalNotes,
    });
  }
}