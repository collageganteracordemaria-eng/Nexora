import { TESTIMONIALS } from "@/data/testimonials";

export function CommunitySpotlight() {
  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">Comunidad</p>
      <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">Lo que dicen al jugar</h2>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <div
            key={t.name}
            className="card-glow relative flex flex-col rounded-2xl border border-border bg-surface p-6"
          >
            <span className="font-display text-4xl leading-none text-primary/40">“</span>
            <p className="mt-2 flex-1 text-sm text-foreground/90">{t.quote}</p>
            <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-black text-[#06101c]">
                {t.name.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-muted">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}