export const CATEGORIES: Record<string, { label: string; tag: string }> = {
  general: { label: "General", tag: "tag-violet" },
  preguntas: { label: "Preguntes", tag: "tag-cyan" },
  "santes-tiles": { label: "Santes Tiles", tag: "tag-pink" },
  "gegants-runner": { label: "Gegants Runner", tag: "tag-amber" },
  "gegants-bros": { label: "Gegants Bros", tag: "tag-lime" },
  ideas: { label: "Idees", tag: "tag-lime" },
  presumir: { label: "Presumeix", tag: "tag-pink" },
};

export interface Post {
  id: string; category: string; title: string; body: string; authorName: string; authorAvatar: string;
  official: boolean; pinned: boolean; likeCount: number; replyCount: number; liked: boolean; mine: boolean;
  createdAt: string; lastActivityAt: string;
}
export interface Reply { id: string; body: string; authorName: string; authorAvatar: string; official: boolean; mine: boolean; createdAt: string }

type Tr = (key: string, vars?: Record<string, string | number>) => string;

/** "fa 5 min", "hace 5 min", "5 min ago"… segons l'idioma (passa-hi `t` i `locale` del LanguageContext). */
export function timeAgo(iso: string, t?: Tr, locale = "ca-ES") {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  const tt: Tr = t ?? ((k, v) => ({ "ago.now": "ara mateix", "ago.min": `fa ${v?.n} min`, "ago.h": `fa ${v?.n} h`, "ago.d": `fa ${v?.n} d` } as Record<string, string>)[k]);
  if (s < 60) return tt("ago.now");
  const m = Math.round(s / 60);
  if (m < 60) return tt("ago.min", { n: m });
  const h = Math.round(m / 60);
  if (h < 24) return tt("ago.h", { n: h });
  const d = Math.round(h / 24);
  if (d < 30) return tt("ago.d", { n: d });
  return new Date(iso).toLocaleDateString(locale);
}