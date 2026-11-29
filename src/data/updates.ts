
import raw from "./updates.json";

/**
 * Idiomas disponibles en NEXORA.
 */
export type UpdateLanguage = "ca" | "es" | "en" | "fr" | "de";

/**
 * Texto traducido.
 */
export type UpdateTranslations = Partial<
  Record<UpdateLanguage, string>
>;

/**
 * Tipos de novedades.
 */
export type UpdateTag =
  | "nou"
  | "millora"
  | "correccio"
  | "llancament";

/**
 * Estructura de cada novedad.
 */
export interface UpdateEntry {
  id: string;
  date: string;
  tag: UpdateTag;
  title: UpdateTranslations;
  description: UpdateTranslations;
  changes?: string[];
}

/**
 * Estructura preparada para mostrar.
 */
export interface UpdateView extends UpdateEntry {
  year: string;
  dateLabel: string;
  tagLabel: string;
  tagClass: string;
}

const TAGS: Record<UpdateTag, { label: string; cls: string }> = {
  nou: {
    label: "Nou",
    cls: "tag-violet",
  },
  millora: {
    label: "Millora",
    cls: "tag-cyan",
  },
  correccio: {
    label: "Correcció",
    cls: "tag-amber",
  },
  llancament: {
    label: "Llançament",
    cls: "tag-pink",
  },
};

const MONTHS = [
  "Gen",
  "Febr",
  "Març",
  "Abr",
  "Maig",
  "Juny",
  "Jul",
  "Ag",
  "Set",
  "Oct",
  "Nov",
  "Des",
];

/**
 * Formata una data ISO.
 */
function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  const m = MONTHS[Number(month) - 1];

  if (!m) return iso;

  return day
    ? `${Number(day)} ${m} ${year}`
    : `${m} ${year}`;
}

/**
 * Obté el text en l'idioma seleccionat,
 * amb català com a idioma de reserva.
 */
export function getUpdateText(
  translations: UpdateTranslations,
  language: UpdateLanguage
): string {
  return (
    translations[language] ??
    translations.ca ??
    Object.values(translations).find(
      (value): value is string => typeof value === "string"
    ) ??
    ""
  );
}

/**
 * Totes les novetats, de la més recent a la més antiga.
 */
const entries = raw as unknown as UpdateEntry[];

export const UPDATES: UpdateView[] = entries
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

/**
 * Les n novetats més recents (per a la home).
 */
export function getLatestUpdates(n: number): UpdateView[] {
  return UPDATES.slice(0, n);
}
