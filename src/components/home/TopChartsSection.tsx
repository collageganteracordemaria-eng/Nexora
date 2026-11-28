import Link from "next/link";
import { GAMES } from "@/data/games";
import { ROUTES } from "@/lib/routes";

export function TopChartsSection() {
  const ranked = [...GAMES].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  return (
    <section>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">Ranking</p>
          <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">Los más jugados</h2>
        </div>
        <Link href={ROUTES.games} className="text-sm font-semibold text-primary hover:underline">
          Ver catálogo →
        </Link>
      </div>

      <div className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
        {ranked.map((game, i) => (
          <Link
            key={game.id}
            href={ROUTES.game(game.slug)}
            className="group flex items-center gap-5 px-5 py-4 transition hover:bg-surface-2"
          >
            <span className="w-8 shrink-0 font-display text-2xl font-black text-muted group-hover:text-gradient">
              {String(i + 1).padStart(2, "0")}
            </span>

            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-surface-2 to-background text-2xl">
              {game.icon}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold group-hover:text-primary">{game.title}</p>
              <p className="truncate text-xs text-muted">{game.category}</p>
            </div>

            <span className="hidden shrink-0 items-center gap-1 text-sm text-muted sm:flex">
              ⭐ <span className="text-foreground">{game.rating ?? "Nuevo"}</span>
            </span>

            <span className="shrink-0 rounded bg-accent/15 px-2.5 py-1 text-xs font-black text-accent">
              Gratis
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}