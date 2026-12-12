import type { ThemeId } from "../data/sprites";

export type Sfx = "jump" | "flap" | "coin" | "stomp" | "hurt" | "power" | "fire" | "box" | "slam" | "win" | "lose" | "boss" | "heart" | "gralla" | "check" | "select";

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// null = silencio. Valores en semitonos MIDI. 32 corcheas = 4 compases.
type Mel = { root: number; lead: (number | null)[]; bass: number[]; bpm: number };
const BASE_MEL: Record<"day" | "sunset" | "night" | "fire", Mel> = {
  day: { root: 62, bpm: 132, bass: [0, 0, 5, 7],
    lead: [12, null, 16, 19, 21, null, 19, 16, 17, null, 21, 24, 23, null, 21, 19, 12, null, 16, 19, 21, 24, 23, 21, 19, null, 16, 14, 12, null, null, null] },
  sunset: { root: 57, bpm: 118, bass: [0, 3, 5, 7],
    lead: [12, null, 15, 19, 17, null, 15, 12, 10, null, 12, 15, 14, 12, null, null, 12, null, 15, 19, 22, null, 19, 17, 15, null, 14, 12, 10, null, 7, null] },
  night: { root: 52, bpm: 110, bass: [0, 0, 8, 7],
    lead: [19, null, null, 16, 15, null, 12, null, 14, null, 15, 16, 19, null, null, null, 21, null, 19, 16, 15, null, 14, 12, 11, null, 12, 14, 12, null, null, null] },
  fire: { root: 50, bpm: 146, bass: [0, 1, 0, 6],
    lead: [12, 13, 12, null, 19, null, 18, 17, 15, 13, 12, null, 13, null, 15, 17, 12, 13, 12, null, 20, null, 19, 17, 15, null, 13, 12, 13, 15, 13, null] },
};

/** Temas nuevos: misma base melódica en otra tonalidad y tempo (cada nivel suena distinto). */
const MEL: Record<ThemeId, Mel> = {
  ...BASE_MEL,
  dawn: { ...BASE_MEL.day, root: 65, bpm: 140 },
  ember: { ...BASE_MEL.sunset, root: 55, bpm: 126 },
  snow: { ...BASE_MEL.night, root: 60, bpm: 104 },
  cave: { ...BASE_MEL.fire, root: 46, bpm: 150 },
  royal: { ...BASE_MEL.fire, root: 53, bpm: 154 },
  cim: { ...BASE_MEL.fire, root: 53, bpm: 154 },
};

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicG!: GainNode;
  private sfxG!: GainNode;
  private noise: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private theme: ThemeId | null = null;
  private step = 0;
  private nextT = 0;
  private song: HTMLAudioElement | null = null;
  private songUrl: string | null = null;
  music = 0.55;
  sfxVol = 0.8;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(ctx.destination);
    this.musicG = ctx.createGain(); this.musicG.gain.value = this.music * 0.35; this.musicG.connect(this.master);
    this.sfxG = ctx.createGain(); this.sfxG.gain.value = this.sfxVol * 0.5; this.sfxG.connect(this.master);
    const len = ctx.sampleRate * 0.4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    return ctx;
  }

  /** Debe llamarse desde un gesto del usuario (clic / tecla). */
  resume() { const c = this.ensure(); if (c && c.state === "suspended") void c.resume(); }

  setVolumes(music: number, sfx: number) {
    this.music = music; this.sfxVol = sfx;
    if (this.ctx) { this.musicG.gain.value = this.songUrl ? 0 : music * 0.35; this.sfxG.gain.value = sfx * 0.5; }
    if (this.song) this.song.volume = Math.min(1, music * 1.1);
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, dest: AudioNode, t0 = 0, slideTo?: number) {
    const c = this.ctx!; const t = c.currentTime + t0;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  private burst(dur: number, vol: number, freq: number, t0 = 0) {
    const c = this.ctx!; const t = c.currentTime + t0;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(t); s.stop(t + dur);
  }

  sfx(name: Sfx) {
    const c = this.ensure(); if (!c || this.sfxVol <= 0) return;
    const d = this.sfxG;
    switch (name) {
      case "jump": this.tone(300, 0.18, "square", 0.35, d, 0, 640); break;
      case "flap": this.burst(0.12, 0.3, 900); this.tone(220, 0.1, "triangle", 0.25, d, 0, 400); break;
      case "coin": this.tone(988, 0.07, "square", 0.3, d); this.tone(1319, 0.2, "square", 0.3, d, 0.07); break;
      case "stomp": this.tone(220, 0.12, "square", 0.4, d, 0, 80); this.burst(0.08, 0.35, 1800); break;
      case "hurt": this.tone(400, 0.35, "sawtooth", 0.4, d, 0, 90); break;
      case "power": [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, "triangle", 0.35, d, i * 0.07)); break;
      case "fire": this.burst(0.25, 0.45, 1400); this.tone(700, 0.2, "sawtooth", 0.2, d, 0, 200); break;
      case "box": this.tone(150, 0.12, "square", 0.4, d, 0, 90); this.tone(880, 0.12, "triangle", 0.3, d, 0.05); break;
      case "slam": this.tone(110, 0.5, "sine", 0.9, d, 0, 38); this.burst(0.35, 0.6, 300); break;
      case "win": [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.22, "square", 0.3, d, i * 0.13)); break;
      case "lose": [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.3, "sawtooth", 0.35, d, i * 0.2)); break;
      case "boss": this.tone(90, 0.4, "sawtooth", 0.6, d, 0, 50); this.burst(0.3, 0.5, 500); break;
      case "heart": [659, 784, 988].forEach((f, i) => this.tone(f, 0.15, "triangle", 0.35, d, i * 0.08)); break;
      case "gralla": [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.25, "sawtooth", 0.25, d, i * 0.1)); break;
      case "check": this.tone(660, 0.1, "square", 0.3, d); this.tone(990, 0.25, "square", 0.3, d, 0.1); break;
      case "select": this.tone(520, 0.06, "square", 0.25, d); break;
    }
  }

  // ---------- música procedural: gralla + tabal ----------
  startMusic(theme: ThemeId) {
    const c = this.ensure(); if (!c) return;
    if (this.theme === theme && this.timer) return;
    this.stopMusic(); this.theme = theme; this.step = 0; this.nextT = c.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 50);
  }
  stopMusic() { if (this.timer) clearInterval(this.timer); this.timer = null; this.theme = null; this.setPowerSong(null); }
  pauseMusic() { if (this.ctx?.state === "running") void this.ctx.suspend(); this.song?.pause(); }
  resumeMusic() { if (this.ctx?.state === "suspended") void this.ctx.resume(); if (this.songUrl && this.song) void this.song.play().catch(() => undefined); }
  /** Canción externa mientras hay poder; silencia la música procedural. null = vuelve la música normal. */
  setPowerSong(url: string | null, fallback?: string) {
    if (url === this.songUrl) return;
    this.songUrl = url;
    if (this.ctx) this.musicG.gain.setTargetAtTime(url ? 0 : this.music * 0.35, this.ctx.currentTime, 0.1);
    if (!url) { if (this.song) { this.song.pause(); this.song.currentTime = 0; } return; }
    if (typeof Audio === "undefined" || this.music <= 0) return;
    if (!this.song) { this.song = new Audio(); this.song.loop = true; this.song.preload = "auto"; }
    this.song.onerror = () => { if (fallback && this.song && this.songUrl === url && this.song.src !== fallback) { this.song.src = fallback; void this.song.play().catch(() => undefined); } };
    if (this.song.src !== url) this.song.src = url;
    this.song.volume = Math.min(1, this.music * 1.1);
    this.song.currentTime = 0; void this.song.play().catch(() => undefined);
  }

  private schedule() {
    const c = this.ctx; if (!c || !this.theme || this.music <= 0) { if (c && this.theme) this.nextT = c.currentTime + 0.1; return; }
    const m = MEL[this.theme], eighth = 60 / m.bpm / 2;
    while (this.nextT < c.currentTime + 0.25) {
      const s = this.step % 32, bar = Math.floor(s / 8), pos = s % 8, t = this.nextT - c.currentTime;
      const note = m.lead[s];
      if (note != null) this.gralla(midi(m.root + 12 + note + (this.step >= 32 && pos === 0 ? 0 : 0)), eighth * 1.6, t);
      if (pos % 2 === 0) this.tone2(midi(m.root - 12 + m.bass[bar]), eighth * 1.8, "triangle", 0.5, t);
      if (pos === 0 || pos === 4) this.tabal(t, pos === 0 ? 1 : 0.7);
      else if (pos % 2 === 1) this.hat(t);
      if (s === 30 || s === 31) this.tabal(t, 0.5);
      this.nextT += eighth; this.step++;
    }
  }
  private gralla(freq: number, dur: number, t0: number) {
    const c = this.ctx!, t = c.currentTime + t0;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = 1.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.5; lg.gain.value = freq * 0.012; lfo.connect(lg);
    for (const det of [-7, 7]) {
      const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = freq; o.detune.value = det; lg.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + dur + 0.05);
    }
    lfo.start(t); lfo.stop(t + dur + 0.05); f.connect(g); g.connect(this.musicG);
  }
  private tone2(freq: number, dur: number, type: OscillatorType, vol: number, t0: number) { this.tone(freq, dur, type, vol, this.musicG, t0); }
  private tabal(t0: number, v: number) {
    this.tone(150, 0.22, "sine", 0.9 * v, this.musicG, t0, 55);
    const c = this.ctx!, t = c.currentTime + t0, s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; const g = c.createGain();
    g.gain.setValueAtTime(0.35 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); s.connect(f); f.connect(g); g.connect(this.musicG); s.start(t); s.stop(t + 0.1);
  }
  private hat(t0: number) {
    const c = this.ctx!, t = c.currentTime + t0, s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6000; const g = c.createGain();
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); s.connect(f); f.connect(g); g.connect(this.musicG); s.start(t); s.stop(t + 0.05);
  }
  dispose() { this.stopMusic(); this.song = null; void this.ctx?.close(); this.ctx = null; }
}
