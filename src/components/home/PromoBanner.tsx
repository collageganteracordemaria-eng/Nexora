import { NexoraMark } from "@/components/ui/Logo";

export function PromoBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-surface via-surface-2 to-background">
      <div aria-hidden className="absolute inset-0 bg-grid opacity-20" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/25 blur-[100px]"
      />
      <div className="relative flex flex-col items-center gap-6 px-6 py-8 sm:flex-row sm:px-10">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent">
          <NexoraMark className="h-8 w-8" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-xl font-black sm:text-2xl">
            Construida por Nexora, pensada para jugar rápido
          </p>
          <p className="mt-1 text-sm text-muted">
            Sin instalaciones, sin esperas: abre el navegador y juega directamente.
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-2 rounded-full bg-accent/15 px-4 py-2 text-sm font-bold text-accent">
          ✓ 100% en el navegador
        </span>
      </div>
    </div>
  );
}