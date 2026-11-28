import raw from "./updates.json";
import type { Language, Localized } from "@/context/LanguageContext";

/**
 * Les novetats viuen a `src/data/updates.json`.
 * Per afegir-ne una, copia un bloc del JSON i canvia els camps. No cal tocar res més.
 *
 *  - id           identificador únic (sense espais)
 *  - date         "2026-11" o "2026-11-24" (la data completa s'ordena millor)
 *  - tag          "nou" | "millora" | "correccio" | "llancament"
 *  - title        { ca, es, en, fr, de }  (si falta un idioma, es veu el català)
 *  - description  { ca, es, en, fr, de }
 *  - changes      (opcional) { ca: [...], es: [...], ... } llista de canvis; es veu a /news
 */
export type UpdateTag = "nou" | "millora" | "correccio" | "llancament";

export interface UpdateEntry {
  id: string;
  date: string;
  tag: UpdateTag;
  title: Localized;
  description: Localized;
  changes?: Partial<Record<Language, string[]>>;
}

export interface UpdateView extends UpdateEntry {
  year: string;
}

const TAGS: Record<UpdateTag, string> = {
  nou: "tag-violet",
  millora: "tag-cyan",
  correccio: "tag-amber",
  llancament: "tag-pink",
};

const MONTHS: Record<Language, string[]> = {
  ca: ["Gen", "Febr", "Març", "Abr", "Maig", "Juny", "Jul", "Ag", "Set", "Oct", "Nov", "Des"],
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"],
  de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
};

export function formatUpdateDate(iso: string, language: Language): string {
  const [year, month, day] = iso.split("-");
  const m = MONTHS[language][Number(month) - 1];
  if (!m) return iso;
  return day ? `${Number(day)} ${m} ${year}` : `${m} ${year}`;
}

export function updateTagClass(tag: UpdateTag): string {
  return TAGS[tag] ?? TAGS.nou;
}

/** Totes les novetats, de la més recent a la més antiga. */
export const UPDATES: UpdateView[] = (raw as UpdateEntry[])
  .map((u) => ({ ...u, tag: (u.tag in TAGS ? u.tag : "nou") as UpdateTag, year: u.date.slice(0, 4) }))
  .sort((a, b) => b.date.localeCompare(a.date));

/** Les `n` novetats més recents (per a la home). */
export function getLatestUpdates(n: number): UpdateView[] {
  return UPDATES.slice(0, n);
}