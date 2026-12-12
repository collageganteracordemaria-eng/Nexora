import { BASE, CHAR_FILES, LEVEL_FILES, OBJECT_FILES, themeImagePaths, type ThemeId } from "../data/sprites";

export type Img = HTMLImageElement;
export interface Assets {
  chars: Record<string, Img>;
  objs: Record<string, Img>;
  level: Record<string, Img>; // del tema activo
  /** true si alguna imagen del nivel no existe todavía y se usó la del tema de respaldo. */
  fallbackUsed: boolean;
}

const cache = new Map<string, Promise<Img>>();
function load(src: string): Promise<Img> {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => resolve(im);
      im.onerror = () => { cache.delete(src); reject(new Error("No s'ha pogut carregar " + src)); };
      im.src = src;
    });
    cache.set(src, p);
  }
  return p;
}

async function group(dir: string, names: string[], onTick?: () => void): Promise<Record<string, Img>> {
  const out: Record<string, Img> = {};
  await Promise.all(names.map(async (n) => { out[n] = await load(`${BASE}/${dir}/${n}.webp`); onTick?.(); }));
  return out;
}
/** Imagen de nivel: prueba la carpeta propia del tema y, si falta, la del tema de respaldo. */
async function levelImage(theme: ThemeId, name: string): Promise<{ im: Img; fb: boolean }> {
  const paths = themeImagePaths(theme, name); let last: unknown;
  for (let i = 0; i < paths.length; i++) {
    try { return { im: await load(paths[i]), fb: i > 0 }; } catch (err) { last = err; }
  }
  throw last;
}
async function levelGroup(theme: ThemeId, names: string[], onTick?: () => void): Promise<{ out: Record<string, Img>; fb: boolean }> {
  const out: Record<string, Img> = {}; let fb = false;
  await Promise.all(names.map(async (n) => { const r = await levelImage(theme, n); out[n] = r.im; fb ||= r.fb; onTick?.(); }));
  return { out, fb };
}
async function optionalImages(entries: Array<[string, string]>): Promise<Record<string, Img>> {
  const pairs = await Promise.all(entries.map(async ([key, path]) => {
    try { return [key, await load(`${BASE}/${path}`)] as const; }
    catch { return null; }
  }));
  return Object.fromEntries(pairs.filter((p): p is readonly [string, Img] => p !== null));
}

export async function loadAssets(theme: ThemeId, onProgress?: (f: number) => void): Promise<Assets> {
  const total = CHAR_FILES.length + OBJECT_FILES.length + LEVEL_FILES.length;
  let n = 0;
  const tick = () => onProgress?.(++n / total);
  const [chars, objs, levelRes, custom] = await Promise.all([
    group("chars", CHAR_FILES, tick),
    group("objects", OBJECT_FILES, tick),
    levelGroup(theme, LEVEL_FILES, tick),
    optionalImages([
      ...(["geganta", "manelo", "toneta", "robafaves"].flatMap(id =>
        ["idle", "run-r1", "run-r2", "run-l1", "run-l2", "jump-r", "jump-l", "hurt", "special-prepare-1", "special-prepare-2", "special-use-1", "special-use-2"]
          .map(frame => [`gb-${id}-${frame}`, `characters/${id}/${frame}.webp`] as [string, string])
      )),
      ...(["dragalio", "toro-1", "toro-2"].flatMap(id =>
        ["idle-1", "idle-2", "fire-1", "fire-2", "hurt"].map(frame => [`enemy-${id}-${frame}`, `enemies/${id}/${frame}.webp`] as [string, string])
      )),
      ...["g", "t", "m"].flatMap(l => CHAR_FILES.filter(f => f.startsWith("p-")).map(f => f.slice(2)).flatMap(f =>
        [[`${l}-${f}`, `chars/${l}-${f}.png`], [`${l}-${f}-w`, `chars/${l}-${f}.webp`]] as [string, string][])),
      ...["idle", "r", "run-l1", "run-l2", "run-r1", "run-r2", "vol-l1", "vol-l2", "vol-r1", "vol-r2", "vol-picado-l", "vol-picado-r",
        "prepaRayo-l", "prepaRayo-r", "prepaTornado-l", "prepaTornado-r"].map(f => [`a-${f}`, `chars/a-${f}.webp`] as [string, string]),
      ["boss-special-1", "bosses/special-1.webp"], ["boss-special-2", "bosses/special-2.webp"],
      ["boss-dragon-special", "chars/dr-r-special.png"],
      ["boss-momerota-special", "chars/m-r-special.png"],
      ["boss-momeroteta-special", "chars/m2-r-special.png"],
      ["boss-momerota-idle", "chars/m-r.png"], ["boss-momeroteta-idle", "chars/m2-r.png"],
      ["pillar-fire", "objects/pilar-fire.png"],
    ]),
  ]);
  return { chars: { ...chars, ...custom }, objs, level: levelRes.out, fallbackUsed: levelRes.fb };
}

/** Imagen suelta (portadas del menú). */
export const loadImage = (path: string) => load(`${BASE}/${path}`);
