
import { UPDATES } from "../../data/update";

const TAG_STYLES: Record<string, string> = {
  Nuevo: "bg-primary/15 text-primary",
  Mejora: "bg-accent/15 text-accent",
  Lanzamiento: "bg-fuchsia-500/15 text-fuchsia-300",
};

export function UpdatesTimeline() {
  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">
        Registro
      </p>

      <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">
        Novetats de NEXORA
      </h2>

      <div className="relative mt-8 border-l border-border pl-6">
        {UPDATES.map((update, index) => (
          <div
            key={`${update.date}-${index}`}
            className="relative pb-8 last:pb-0"
          >
            <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-gradient-to-br from-primary to-accent shadow-[0_0_12px_-2px] shadow-primary/70" />

            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              {update.date}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold">
                {Object.values(update.title)[0] ?? ""}
              </h3>

              <span
                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                  TAG_STYLES[update.tag] ?? "bg-surface-2 text-muted"
                }`}
              >
                {update.tag}
              </span>
            </div>

            <p className="mt-1.5 max-w-xl text-sm text-muted">
              {Object.values(update.description)[0] ?? ""}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
