"use client";

export function NewsletterCTA() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-12 sm:px-12">
      <div aria-hidden className="absolute inset-0 bg-grid opacity-20" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]"
      />
      <div className="relative mx-auto max-w-xl text-center">
        <span className="text-3xl">📬</span>
        <h2 className="mt-3 font-display text-2xl font-black sm:text-3xl">
          Entérate de cada juego nuevo
        </h2>
        <p className="mt-2 text-sm text-muted">
          Un correo ocasional cuando lancemos algo nuevo a NEXORA. Nada de spam.
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            placeholder="tucorreo@ejemplo.com"
            className="flex-1 rounded-md border border-border bg-surface-2 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary/50"
          />
          <button
            type="submit"
            className="rounded-md bg-gradient-to-r from-primary to-primary-2 px-6 py-3 text-sm font-bold text-[#06101c] shadow-[0_0_20px_-4px] shadow-primary/70 transition hover:brightness-110"
          >
            Suscribirme
          </button>
        </form>
      </div>
    </section>
  );
}