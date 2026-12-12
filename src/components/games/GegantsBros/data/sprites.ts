/** Lista de imágenes y puntos de anclaje de la cabeza (fracción x del sprite) para el jugador. */
export const BASE = "/games/gegants-bros";

export const PLAYER_ANCHOR: Record<string, number> = {
  "p-burn": 0.63, "p-gralla-l": 0.439, "p-gralla-r": 0.598, "p-idle-gralla": 0.436, "p-idle-wings": 0.504, "p-idle": 0.522,
  "p-jump-l": 0.284, "p-jump-r": 0.756, "p-pose": 0.623, "p-run-l1": 0.227, "p-run-l2": 0.209, "p-run-r1": 0.77, "p-run-r2": 0.738,
  "p-wjump-l": 0.534, "p-wjump-r": 0.47, "p-wrun-l1": 0.5, "p-wrun-l2": 0.522, "p-wrun-r1": 0.466, "p-wrun-r2": 0.503,
};

export const CHAR_FILES = [
  "p-burn", "p-gralla-l", "p-gralla-r", "p-idle-gralla", "p-idle-wings", "p-idle", "p-jump-l", "p-jump-r", "p-pose",
  "p-run-l1", "p-run-l2", "p-run-r1", "p-run-r2", "p-wjump-l", "p-wjump-r", "p-wrun-l1", "p-wrun-l2", "p-wrun-r1", "p-wrun-r2",
  "dev-r1", "dev-r2", "dev-l1", "dev-l2",
  "dr-l-open", "dr-l-fold", "dr-l-fire", "dr-r-open", "dr-r-fold", "dr-r-fire",
];
export const OBJECT_FILES = [
  "money", "box", "box-used", "wings", "fireball", "drum", "gralla-fire", "gralla-gold", "gralla-green", "gralla-purple", "gralla-red", "heart",
];
export const LEVEL_FILES = ["sky", "ground", "edif1", "edif2", "blk1-l", "blk1-m", "blk1-r", "blk2-l", "blk2-m", "blk2-r"];
export const THEMES = ["day", "sunset", "night", "fire", "dawn", "ember", "snow", "cave", "royal", "cim"] as const;
export type ThemeId = (typeof THEMES)[number];

/**
 * Cada nivel tiene SU cielo, SU suelo y SUS casas: carpeta public/games/gegants-bros/level/<dir>/
 * con sky, ground, edif1, edif2, blk1-l/m/r y blk2-l/m/r (.webp).
 * Mientras una imagen no exista en la carpeta del nivel, se usa la del tema `fallback`
 * (así los niveles nuevos ya funcionan y, al subir tus imágenes, se usan solas).
 */
export const THEME_ASSETS: Record<ThemeId, { dir: string; fallback?: ThemeId }> = {
  day: { dir: "day" }, sunset: { dir: "sunset" }, night: { dir: "night" }, fire: { dir: "fire" },
  dawn: { dir: "dawn", fallback: "day" },
  ember: { dir: "ember", fallback: "sunset" },
  snow: { dir: "snow", fallback: "day" },
  cave: { dir: "cave", fallback: "fire" },
  royal: { dir: "royal", fallback: "night" },
  cim: { dir: "cim", fallback: "night" },
};
/** Rutas a probar para una imagen de nivel: primero la propia, luego las de respaldo. */
export function themeImagePaths(theme: ThemeId, file: string): string[] {
  const out: string[] = []; let t: ThemeId | undefined = theme;
  while (t) { out.push(`${BASE}/level/${THEME_ASSETS[t].dir}/${file}.webp`); t = THEME_ASSETS[t].fallback; }
  return out;
}
