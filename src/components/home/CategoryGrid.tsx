import Link from "next/link";
import { ROUTES } from "@/lib/routes";

const CATEGORIES = [
  { name: "Puzzle", icon: "🧩", gradient: "from-violet-500/20 to-surface" },
  { name: "Acción", icon: "⚔️", gradient: "from-rose-500/20 to-surface" },
  { name: "Arcade", icon: "🕹️", gradient: "from-cyan-500/20 to-surface" },
  { name: "Nuevo", icon: "🚀", gradient: "from-emerald-500/20 to-surface" },
];

export function CategoryGrid() {
  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">Explora</p>
      <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">Por categoría</h2>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.name}
            href={ROUTES.games}
            className={`card-glow group relative flex flex-col items-center gap-3 overflow-hidden rounded-xl border border-border bg-gradient-to-br px-4 py-10 text-center transition hover:-translate-y-1 ${cat.gradient}`}
          >
            <span className="text-5xl transition-transform group-hover:scale-110">{cat.icon}</span>
            <span className="text-lg font-semibold">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}