export function BentoGrid() {
  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">Per què NEXORA</p>
      <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">
        Hecha para jugar sin fricción
      </h2>

      <div className="mt-6 grid gap-4 md:grid-cols-3 md:grid-rows-2">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 to-surface p-7 md:col-span-2 md:row-span-2">
          <div aria-hidden className="absolute inset-0 bg-grid opacity-20" />
          <span className="relative text-4xl">⚡</span>
          <h3 className="relative mt-4 font-display text-2xl font-black">Juega al instante</h3>
          <p className="relative mt-2 max-w-md text-muted">
            Sin descargas, sin instaladores, sin esperas de compilación. Un clic y estás
            jugando directamente desde el navegador, en cualquier dispositivo.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <span className="text-3xl">📈</span>
          <h3 className="mt-3 font-display text-lg font-bold">Catálogo vivo</h3>
          <p className="mt-1.5 text-sm text-muted">
            Juegos nuevos y actualizaciones llegan constantemente.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <span className="text-3xl">🆓</span>
          <h3 className="mt-3 font-display text-lg font-bold">100% gratuito</h3>
          <p className="mt-1.5 text-sm text-muted">
            Tot el catàleg de NEXORA es y será gratis para jugar.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-gradient-to-br from-accent/15 to-surface p-6 md:col-span-1">
          <span className="text-3xl">💬</span>
          <h3 className="mt-3 font-display text-lg font-bold">Comunidad activa</h3>
          <p className="mt-1.5 text-sm text-muted">
            Valoraciones y comentarios reales de quienes ya están jugando.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 md:col-span-2">
          <span className="text-3xl">🛠️</span>
          <h3 className="mt-3 font-display text-lg font-bold">Diseñada por Nexora</h3>
          <p className="mt-1.5 text-sm text-muted">
            Cada pantalla, cada detalle y cada juego se piensa desde cero, no se copia de plantillas.
          </p>
        </div>
      </div>
    </section>
  );
}