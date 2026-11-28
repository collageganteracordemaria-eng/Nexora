import raw from "./updates.json";

/**
 * Les novetats viuen a `src/data/updates.json`.
 * Per afegir-ne una, copia un bloc del JSON i canvia els camps. No cal tocar res més.
 *
 *  - id           identificador únic (sense espais)
 *  - date         "2026-11" o "2026-11-24" (la data completa s'ordena millor)
 *  - tag          "nou" | "millora" | "correccio" | "llancament"
 *  - title        títol curt
 *  - description  una o dues frases
 *  - changes      (opcional) llista de canvis concrets; es veu a la pàgina /news
 */
export type UpdateTag = "nou" | "millora" | "correccio" | "llancament";

export interface UpdateEntry {
  id: string;
  date: string;
  tag: UpdateTag;
  title: string;
  description: string;
  changes?: string[];
}

export interface UpdateView extends UpdateEntry {
  year: string;
  dateLabel: string;
  tagLabel: string;
  tagClass: string;
}

const TAGS: Record<UpdateTag, { label: string; cls: string }> = {
  nou: { label: "Nou", cls: "tag-violet" },
  millora: { label: "Millora", cls: "tag-cyan" },
  correccio: { label: "Correcció", cls: "tag-amber" },
  llancament: { label: "Llançament", cls: "tag-pink" },
};

const MONTHS = ["Gen", "Febr", "Març", "Abr", "Maig", "Juny", "Jul", "Ag", "Set", "Oct", "Nov", "Des"];

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  const m = MONTHS[Number(month) - 1];
  if (!m) return iso;
  return day ? `${Number(day)} ${m} ${year}` : `${m} ${year}`;
}

/** Totes les novetats, de la més recent a la més antiga. */
export const UPDATES: UpdateView[] = (raw as UpdateEntry[])
  .map((u) => {
    const tag = TAGS[u.tag] ? u.tag : "nou";
    return {
      ...u,
      tag,
      year: u.date.slice(0, 4),
      dateLabel: formatDate(u.date),
      tagLabel: TAGS[tag].label,
      tagClass: TAGS[tag].cls,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

/** Les `n` novetats més recents (per a la home). */
export function getLatestUpdates(n: number): UpdateView[] {
  return UPDATES.slice(0, n);
}