export interface SongProgress {
  stars: number;
  bestScore: number;
  exUnlocked: boolean;
  /** Highest speed tier unlocked for this song (1-5). */
  unlockedSpeed?: number;
}

export interface KeyConfig {
  lane0: string[];
  lane1: string[];
  lane2: string[];
  lane3: string[];
}

export type SpeedKey = 'easy' | 'normal' | 'hard';

export interface ProfileData {
  name: string;
  since: string;
  plays: number;
}

const KEYS_KEY = 'santes_keys';
const PROGRESS_KEY = 'santes_progress';
const SPEED_KEY = 'santes_speed';
const PROFILE_KEY = 'santes_profile';

export const DEFAULT_KEYS: KeyConfig = {
  lane0: ['a', 'ArrowLeft'],
  lane1: ['s', 'ArrowDown'],
  lane2: ['d', 'ArrowRight'],
  lane3: ['w', 'ArrowUp'],
};

export const DEFAULT_SPEEDS: Record<SpeedKey, number> = { easy: 260, normal: 340, hard: 420 };

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function loadKeyConfig(): KeyConfig {
  const saved = safeGet<KeyConfig | null>(KEYS_KEY, null);
  if (saved && saved.lane0 && saved.lane1 && saved.lane2 && saved.lane3) return saved;
  return JSON.parse(JSON.stringify(DEFAULT_KEYS));
}

export function saveKeyConfig(cfg: KeyConfig) {
  safeSet(KEYS_KEY, cfg);
}

export function buildKeyMap(cfg: KeyConfig): Record<string, number> {
  const map: Record<string, number> = {};
  (['lane0', 'lane1', 'lane2', 'lane3'] as const).forEach((lane, idx) => {
    cfg[lane].forEach((k) => {
      if (k) map[k] = idx;
    });
  });
  return map;
}

export function loadSpeeds(): Record<SpeedKey, number> {
  return safeGet(SPEED_KEY, DEFAULT_SPEEDS);
}

export function saveSpeeds(cfg: Record<SpeedKey, number>) {
  safeSet(SPEED_KEY, cfg);
}

export function getProgress(): Record<string, SongProgress> {
  return safeGet(PROGRESS_KEY, {});
}

export function getSongProgress(id: string): SongProgress {
  const p = getProgress();
  return p[id] || { stars: 0, bestScore: 0, exUnlocked: false, unlockedSpeed: 1 };
}

export function setSongProgress(id: string, data: Partial<SongProgress>) {
  const p = getProgress();
  p[id] = { ...getSongProgress(id), ...data, unlockedSpeed: Math.max(1, Math.min(5, data.unlockedSpeed ?? getSongProgress(id).unlockedSpeed ?? (getSongProgress(id).exUnlocked ? 2 : 1))) };
  safeSet(PROGRESS_KEY, p);
}

export function loadProfile(): ProfileData {
  return safeGet(PROFILE_KEY, { name: 'Jugador', since: '', plays: 0 });
}

export function saveProfile(data: ProfileData) {
  safeSet(PROFILE_KEY, data);
}

export function incrementPlays(): ProfileData {
  const profile = loadProfile();
  if (!profile.since) profile.since = new Date().toISOString().slice(0, 10);
  profile.plays = (profile.plays || 0) + 1;
  saveProfile(profile);
  return profile;
}