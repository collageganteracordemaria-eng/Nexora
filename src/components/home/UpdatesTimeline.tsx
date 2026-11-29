
import {
  UPDATES,
  getUpdateText,
  type UpdateLanguage,
} from "../../data/updates";

const TAG_STYLES: Record<string, string> = {
  nou: "bg-primary/15 text-primary",
  millora: "bg-accent/15 text-accent",
  correccio: "bg-amber-500/15 text-amber-300",
  llancament: "bg-fuchsia-500/15 text-fuchsia-300",
};

const TAG_LABELS: Record<string, Record<UpdateLanguage, string>> = {
  nou: {
    ca: "Nou",
    es: "Nuevo",
    en: "New",
    fr: "Nouveau",
    de: "Neu",
  },
  millora: {
    ca: "Millora",
    es: "Mejora",
    en: "Improvement",
    fr: "Amélioration",
    de: "Verbesserung",
  },
  correccio: {
    ca: "Correcció",
    es: "Corrección",
    en: "Fix",
    fr: "Correction",
    de: "Korrektur",
  },
  llancament: {
    ca: "Llançament",
    es: "Lanzamiento",
    en: "Launch",
    fr: "Lancement",
    de: "Start",
  },
};

interface UpdatesTimelineProps {
  language?: UpdateLanguage;
}

export function UpdatesTimeline({
  language = "ca",
}: UpdatesTimelineProps) {
  const sectionTitles: Record<UpdateLanguage, string> = {
    ca: "Novetats de NEXORA",
    es: "Novedades de NEXORA",
    en: "NEXORA Updates",
    fr: "Actualités de NEXORA",
    de: "NEXORA Neuigkeiten",
  };

  const registerLabels: Record<UpdateLanguage, string> = {
    ca: "Registre",
    es: "Registro",
    en: "Changelog",
    fr: "Journal des modifications",
    de: "Änderungsprotokoll",
  };

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">
        {registerLabels[language]}
      </p>

      <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">
        {sectionTitles[language]}
      </h2>

      <div className="relative mt-8 border-l border-border pl-6">
        {UPDATES.map((update) => (
          <div
            key={update.id}
            className="relative pb-8 last:pb-0"
          >
            <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-gradient-to-br from-primary to-accent shadow-[0_0_12px_-2px] shadow-primary/70" />

            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              {update.dateLabel}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold">
                {getUpdateText(update.title, language)}
              </h3>

              <span
                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                  TAG_STYLES[update.tag] ?? "bg-surface-2 text-muted"
                }`}
              >
                {TAG_LABELS[update.tag]?.[language] ?? update.tag}
              </span>
            </div>

            <p className="mt-1.5 max-w-xl text-sm text-muted">
              {getUpdateText(update.description, language)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
