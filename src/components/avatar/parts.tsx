import type { ReactNode } from "react";

/**
 * SOLUCIÓN DE «FUSIÓN» DE PIEZAS
 * Todas las piezas se dibujan sobre el MISMO lienzo (300 × 460) con las mismas anclas:
 *   · cabeza centrada en (150, 122), radio ≈ 56  · cuerpo desde y = 172 hasta 460  · centro x = 150
 * Como comparten lienzo y anclas, cualquier cabeza encaja con cualquier cuerpo (cabeza de drac + cuerpo
 * de geganta…) sin recortar nada. Cada pieza es una capa (z) y se apilan: cuerpo < cabeza < cara < ojos < pelo < accesorio.
 * Para usar ARTE PROPIO: exporta cada pieza como PNG 300×460 transparente, guárdala como
 * /public/avatar/parts/<sku>.png y añade el sku a /public/avatar/parts/manifest.json. Se usará en lugar del dibujo vectorial.
 */
export const FIGURES = [
  { id: "gegant", name: "Gegant" },
  { id: "geganta", name: "Geganta" },
  { id: "drac", name: "Drac" },
  { id: "momerota", name: "Momerota" },
  { id: "aliga", name: "Àliga" },
] as const;
export type FigureId = (typeof FIGURES)[number]["id"];

export const SLOT_ORDER = ["body", "head", "face", "eyes", "hair", "accessory"] as const;
export const SLOT_LABEL: Record<string, string> = { head: "Cap", body: "Cos", face: "Cara", hair: "Cabell", eyes: "Ulls", accessory: "Accessori" };

const HEADS: Record<FigureId, ReactNode> = {
  gegant: (
    <g>
      <circle cx="150" cy="124" r="54" fill="#e6b08a" stroke="#6b3b22" strokeWidth="3" />
      <path d="M100 112c4-30 28-44 50-44s46 14 50 44c-10-14-30-20-50-20s-40 6-50 20z" fill="#3a2418" />
      <circle cx="128" cy="140" r="9" fill="#e8806f" opacity=".55" /><circle cx="172" cy="140" r="9" fill="#e8806f" opacity=".55" />
      <path d="M116 150c12 8 20 2 34 4 14-2 22 4 34-4-4 12-16 18-34 16-18 2-30-4-34-16z" fill="#3a2418" />
      <path d="M104 78l10-26 18 18 18-28 18 28 18-18 10 26z" fill="#f2c230" stroke="#7a5a08" strokeWidth="3" strokeLinejoin="round" />
    </g>
  ),
  geganta: (
    <g>
      <path d="M92 120c0-50 24-68 58-68s58 18 58 68v70c-14 6-22-10-22-30H114c0 20-8 36-22 30z" fill="#2a1a14" />
      <circle cx="150" cy="126" r="48" fill="#f0c3a0" stroke="#6b3b22" strokeWidth="3" />
      <path d="M104 104c10-24 28-34 46-34s36 10 46 34c-14-10-30-14-46-14s-32 4-46 14z" fill="#2a1a14" />
      <path d="M136 152c8 6 20 6 28 0-4 10-24 10-28 0z" fill="#c2334b" />
      <circle cx="124" cy="142" r="8" fill="#e8806f" opacity=".5" /><circle cx="176" cy="142" r="8" fill="#e8806f" opacity=".5" />
      <path d="M118 74l16-14 16 12 16-12 16 14" fill="none" stroke="#d9dde6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="150" cy="62" r="6" fill="#4aa3df" />
    </g>
  ),
  drac: (
    <g>
      <path d="M104 74l-20-38 36 22zM196 74l20-38-36 22z" fill="#efe6c8" stroke="#6d5a2a" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="150" cy="122" rx="62" ry="52" fill="#3fae5f" stroke="#1d5a30" strokeWidth="3" />
      <path d="M118 70l8-18 8 16 8-20 8 20 8-16 8 18" fill="none" stroke="#1d5a30" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="150" cy="148" rx="36" ry="24" fill="#6fcf86" stroke="#1d5a30" strokeWidth="3" />
      <circle cx="138" cy="144" r="4" fill="#1d5a30" /><circle cx="162" cy="144" r="4" fill="#1d5a30" />
      <path d="M124 160l8 12 8-12zM160 160l8 12 8-12z" fill="#fff" stroke="#1d5a30" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
  momerota: (
    <g>
      <circle cx="150" cy="126" r="54" fill="#f3d9c0" stroke="#5a2a2a" strokeWidth="3" />
      <path d="M96 100c6-44 30-60 54-60s48 16 54 60c-16-12-34-16-54-16s-38 4-54 16z" fill="#d6342c" stroke="#5a2a2a" strokeWidth="3" />
      <path d="M96 100c20-10 38-12 54-12s34 2 54 12" fill="none" stroke="#f2c230" strokeWidth="8" />
      <circle cx="150" cy="38" r="12" fill="#f2c230" stroke="#5a2a2a" strokeWidth="3" />
      <circle cx="150" cy="130" r="13" fill="#d6342c" stroke="#5a2a2a" strokeWidth="3" />
      <path d="M104 148c14 30 78 30 92 0-20 12-72 12-92 0z" fill="#8a1d1d" stroke="#5a2a2a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M118 158h12v8h-12zM136 162h12v8h-12zM154 162h12v8h-12zM172 158h12v8h-12z" fill="#fff" />
    </g>
  ),
  aliga: (
    <g>
      <path d="M96 128c0-44 24-72 54-72s54 28 54 72c0 22-16 40-54 40s-54-18-54-40z" fill="#6b4a2b" stroke="#3a2512" strokeWidth="3" />
      <path d="M110 84c10-26 26-38 40-38s30 12 40 38c-14-12-26-16-40-16s-26 4-40 16z" fill="#f4eee0" stroke="#3a2512" strokeWidth="3" />
      <path d="M150 132l-26 14 26 30 26-30z" fill="#f2b92a" stroke="#7a5a08" strokeWidth="3" strokeLinejoin="round" />
      <path d="M150 132v44" stroke="#7a5a08" strokeWidth="3" />
    </g>
  ),
};

const BODIES: Record<FigureId, ReactNode> = {
  gegant: (
    <g>
      <path d="M96 178h108l62 282H34z" fill="#b3202a" stroke="#5a0f14" strokeWidth="3" strokeLinejoin="round" />
      <path d="M96 178h108l6 32H90z" fill="#f2c230" stroke="#7a5a08" strokeWidth="3" strokeLinejoin="round" />
      <path d="M150 210v250" stroke="#f2c230" strokeWidth="8" />
      <path d="M54 400h192" stroke="#f2c230" strokeWidth="8" />
      <circle cx="150" cy="300" r="9" fill="#f2c230" stroke="#7a5a08" strokeWidth="2" />
    </g>
  ),
  geganta: (
    <g>
      <path d="M100 178h100l66 282H34z" fill="#2a5db0" stroke="#10285a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 178q50 40 100 0l4 24q-54 36-108 0z" fill="#f4f0e6" stroke="#10285a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M106 262h88" stroke="#f2c230" strokeWidth="10" />
      <path d="M70 380q80 24 160 0M52 430q98 26 196 0" fill="none" stroke="#9fc2f0" strokeWidth="5" />
    </g>
  ),
  drac: (
    <g>
      <path d="M110 200L30 140l24 90-30 40 66-12zM190 200l80-60-24 90 30 40-66-12z" fill="#2c7a45" stroke="#14452a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M262 440c30-20 26-60-6-70" fill="none" stroke="#3fae5f" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="150" cy="320" rx="70" ry="132" fill="#3fae5f" stroke="#1d5a30" strokeWidth="3" />
      <ellipse cx="150" cy="330" rx="40" ry="112" fill="#bfe8a8" stroke="#1d5a30" strokeWidth="2" />
      {[250, 290, 330, 370, 410].map(y => <path key={y} d={`M118 ${y}h64`} stroke="#6fa95b" strokeWidth="4" />)}
    </g>
  ),
  momerota: (
    <g>
      <path d="M100 178h100l50 282H50z" fill="#f2c230" stroke="#5a2a2a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M118 178l60 282h-56L92 178zM182 178l30 282h-40l-12-282z" fill="#d6342c" opacity=".92" />
      <path d="M150 178l36 282h-36z" fill="#2a6fbf" opacity=".92" />
      {[110, 150, 190, 230].map((x, i) => <circle key={x} cx={x} cy={184} r="13" fill={i % 2 ? "#fff" : "#f2c230"} stroke="#5a2a2a" strokeWidth="2" />)}
    </g>
  ),
  aliga: (
    <g>
      <path d="M104 196L16 250l40 24-30 40 70-10zM196 196l88 54-40 24 30 40-70-10z" fill="#58391f" stroke="#2f1d0e" strokeWidth="3" strokeLinejoin="round" />
      <path d="M96 178h108l40 282H56z" fill="#7a5230" stroke="#2f1d0e" strokeWidth="3" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map(r => [0, 1, 2].map(c => <path key={`${r}${c}`} d={`M${112 + c * 32 - (r % 2) * 16} ${220 + r * 36}q16 22 32 0`} fill="none" stroke="#c99a62" strokeWidth="4" strokeLinecap="round" />))}
    </g>
  ),
};

/** Dibujo vectorial de una pieza, o null si es un objeto comprado (se pinta con su icono). */
export function partArt(sku: string): { slot: string; node: ReactNode } | null {
  const m = /^fig-(head|body)-(\w+)$/.exec(sku);
  if (!m) return null;
  const fig = m[2] as FigureId;
  const node = (m[1] === "head" ? HEADS : BODIES)[fig];
  return node ? { slot: m[1], node } : null;
}

/** Posición (centro) y tamaño del icono para objetos comprados que aún no tienen arte propio. */
export const EMOJI_ANCHOR: Record<string, { x: number; y: number; size: number }> = {
  face: { x: 150, y: 150, size: 46 },
  eyes: { x: 150, y: 118, size: 40 },
  hair: { x: 150, y: 70, size: 64 },
  accessory: { x: 150, y: 330, size: 120 },
  head: { x: 150, y: 70, size: 64 },
  body: { x: 150, y: 330, size: 100 },
};
