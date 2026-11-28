/**
 * Árbol de tecnologías de la página de Equip.
 *
 * MAPA (TECH_MAP): cada rama (categoría) cuelga del tronco, de ella salen los llenguatges y de cada llenguatge sus frameworks.
 *   Añade una tecnología = añadir su nombre a la lista `fws` del llenguatge que toque (o un nuevo `{ lang, fws }`).
 *   side: "l" o "r" (a qué lado del tronco va la rama). own: true = hecho por ti (se pinta distinto).
 *   col: color de la rama "R G B".
 *
 * LISTA (TECH_TREE): la versión en columnas que se usa en móvil.
 */
export interface MapLang { lang: string; fws: string[] }
export interface MapCat { cat: string; col: string; ink: string; side: "l" | "r"; own?: boolean; langs: MapLang[] }

export const TECH_MAP: MapCat[] = [
  {
    cat: "Frontend", col: "226 178 82", ink: "#140a06", side: "l",
    langs: [
      { lang: "HTML i CSS", fws: ["Tailwind CSS"] },
      { lang: "JavaScript", fws: ["React", "Vue.js", "Leaflet"] },
      { lang: "TypeScript", fws: ["Next.js"] },
    ],
  },
  {
    cat: "Dades", col: "120 200 140", ink: "#06140b", side: "l",
    langs: [
      { lang: "NoSQL", fws: ["MongoDB"] },
      { lang: "APIs", fws: ["REST", "JSON"] },
    ],
  },
  {
    cat: "DevOps", col: "255 112 138", ink: "#1a0710", side: "l",
    langs: [{ lang: "Versions", fws: ["Git", "GitHub"] }],
  },
  {
    cat: "Atlas", col: "255 46 64", ink: "#ffffff", side: "l", own: true,
    langs: [{ lang: "Atlas", fws: ["Urano", "Gea"] }],
  },
  {
    cat: "Backend", col: "232 228 218", ink: "#140a06", side: "r",
    langs: [
      { lang: "JavaScript", fws: ["Node.js", "Express"] },
      { lang: "PHP", fws: ["Laravel"] },
    ],
  },
  {
    cat: "Mòbil", col: "150 170 215", ink: "#070d1a", side: "r",
    langs: [{ lang: "Dart", fws: ["Flutter"] }],
  },
  {
    cat: "Jocs", col: "200 160 255", ink: "#10061a", side: "r",
    langs: [
      { lang: "Lua", fws: ["Roblox Studio"] },
      { lang: "JavaScript", fws: ["Canvas 2D"] },
    ],
  },
];

/* ---- versión en lista (móvil) ---- */
export type TechKind = "lang" | "fw" | "tool" | "own";
export interface TechNode { name: string; kind: TechKind; note?: string }
export interface TechBranch { id: string; title: string; subtitle: string; nodes: TechNode[] }

export const TECH_TREE: TechBranch[] = TECH_MAP.map((c) => ({
  id: c.cat.toLowerCase(),
  title: c.cat,
  subtitle: c.langs.map((l) => l.lang).join(" · "),
  nodes: c.langs.flatMap((l) => [
    { name: l.lang, kind: (c.own ? "own" : "lang") as TechKind },
    ...l.fws.map((f) => ({ name: f, kind: (c.own ? "own" : "fw") as TechKind })),
  ]),
}));
