/** Persistencia local de Gegants Bros: teclas, ajustes y progreso por nivel. */

export type Action = "left" | "right" | "jump" | "run" | "fire" | "down" | "pause" | "slot1" | "slot2" | "slot3" | "special";
export type KeyMap = Record<Action, string[]>;

export const ACTIONS: ReadonlyArray<{ id: Action; label: string; hint: string }> = [
  { id: "left", label: "Esquerra", hint: "Caminar cap enrere" },
  { id: "right", label: "Dreta", hint: "Caminar cap endavant" },
  { id: "jump", label: "Saltar", hint: "Mantén per saltar més alt · doble salt en l'aire (màx. 2 seguits) · amb ales, mantén per planejar" },
  { id: "run", label: "Córrer", hint: "Més velocitat i salts més llargs" },
  { id: "special", label: "Habilitat especial", hint: "Prepara i activa el poder únic del gegant seleccionat" },
  { id: "fire", label: "Gralla de foc", hint: "Dispara boles de foc (cal el poder)" },
  { id: "down", label: "Tabal", hint: "En l'aire: cop de tabal (cal el poder)" },
  { id: "slot1", label: "Objecte 1", hint: "Usa l'objecte de la ranura 1 de l'inventari" },
  { id: "slot2", label: "Objecte 2", hint: "Usa l'objecte de la ranura 2" },
  { id: "slot3", label: "Objecte 3", hint: "Usa l'objecte de la ranura 3" },
  { id: "pause", label: "Pausa", hint: "Pausa i menú" },
];

export const KEY_SLOTS = 3;
export const DEFAULT_KEYS: KeyMap = {
  left: ["ArrowLeft", "a", ""],
  right: ["ArrowRight", "d", ""],
  jump: ["ArrowUp", "w", " "],
  run: ["Shift", "z", ""],
  fire: ["x", "j", ""],
  special: ["v", "", ""],
  down: ["ArrowDown", "s", ""],
  pause: ["Escape", "p", ""],
  slot1: ["1", "", ""],
  slot2: ["2", "", ""],
  slot3: ["3", "", ""],
};

export interface Settings {
  music: number; // 0..1
  sfx: number; // 0..1
  shake: boolean;
  touch: "auto" | "on" | "off";
}
export const DEFAULT_SETTINGS: Settings = { music: 0.55, sfx: 0.8, shake: true, touch: "auto" };

export interface LevelRecord {
  best: number;
  stars: number;
  notes: number;
  grallas: string[];
  time: number;
}
export interface Progress {
  unlocked: number; // nº de niveles desbloqueados
  levels: Record<string, LevelRecord>;
}
export const DEFAULT_PROGRESS: Progress = { unlocked: 1, levels: {} };

const K_KEYS = "gegants_bros_keys_v2";
const K_SET = "gegants_bros_settings_v1";
const K_PROG = "gegants_bros_progress_v1";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* sin almacenamiento */ }
}

/** Normaliza una tecla del teclado para compararla: letras en minúscula. */
export const normKey = (k: string) => (k.length === 1 ? k.toLowerCase() : k);

export const loadKeys = (): KeyMap => {
  const k = read<KeyMap>(K_KEYS, DEFAULT_KEYS);
  const out = {} as KeyMap;
  (Object.keys(DEFAULT_KEYS) as Action[]).forEach((a) => { out[a] = Array.isArray(k[a]) ? Array.from({ length: KEY_SLOTS }, (_, i) => k[a][i] ?? "") : [...DEFAULT_KEYS[a]]; });
  return out;
};
export const saveKeys = (k: KeyMap) => write(K_KEYS, k);
export const loadSettings = (): Settings => read(K_SET, DEFAULT_SETTINGS);
export const saveSettings = (s: Settings) => write(K_SET, s);
export const loadProgress = (): Progress => read(K_PROG, DEFAULT_PROGRESS);
export const saveProgress = (p: Progress) => write(K_PROG, p);

export function keyLabel(key: string) {
  if (!key) return "—";
  const map: Record<string, string> = { ArrowLeft: "← Fletxa", ArrowRight: "→ Fletxa", ArrowUp: "↑ Fletxa", ArrowDown: "↓ Fletxa", " ": "Espai", Shift: "Maj", Escape: "Esc", Enter: "Intro" };
  return map[key] || key.toUpperCase();
}
