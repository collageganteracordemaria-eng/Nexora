import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "NEXORA Studio", description: "L'estudi independent de NEXORA: disseny i desenvolupament de videojocs des de Mataró.", pathname: "/studio" });

const PRINCIPLES = [
  { n: "01", t: "Disseny amb identitat", d: "Cada joc té el seu univers, les seves mecàniques i el seu llenguatge visual. Res de plantilles.", c: "text-neon-violet hover:border-neon-violet/60" },
  { n: "02", t: "Tecnologia connectada", d: "Perfils, progrés i serveis que creixen amb la comunitat, sempre sense instal·lar res.", c: "text-neon-cyan hover:border-neon-cyan/60" },
  { n: "03", t: "Jugar junts", d: "Experiències accessibles, competitives i pensades per compartir a la plaça i al mòbil.", c: "text-neon-pink hover:border-neon-pink/60" },
];

export default function StudioPage() {
  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/games/image-songs/no-hi-ha-prou.webp" alt="" className="h-full w-full object-cover opacity-[0.22]" />
          <div className="absolute inset-0 bg-gradient-to-r from-void via-void/80 to-void/40" />
          <div className="absolute inset-0 bg-[radial-gradient(800px_420px_at_80%_20%,rgb(var(--violet)/0.35),transparent_70%)]" />
        </div>
        <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8">
          <p className="kicker">Nexora Studio · estudi independent</p>
          <h1 className="display mt-4 text-[clamp(3.8rem,12vw,10.5rem)]">
            Fem mons<br />que val la <span className="text-grad">pena</span> jugar.
          </h1>
          <p className="mt-8 max-w-2xl text-xl text-dim">
            Transformem idees en experiències interactives. Dissenyem jocs, tecnologia i comunitats amb personalitat pròpia, des de Mataró.
          </p>
          <Link href="/games" className="btn btn-primary mt-10 text-xl">Veure els jocs</Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8">
        <ol className="grid gap-6 md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <li key={p.n} className={`panel p-7 transition duration-300 hover:-translate-y-1 ${p.c}`}>
              <p className="tech text-5xl">{p.n}</p>
              <h2 className="display mt-4 text-4xl text-fg">{p.t}</h2>
              <p className="mt-3 text-dim">{p.d}</p>
            </li>
          ))}
        </ol>
        <p className="label mt-16 border-t border-line pt-6 text-dim">Nexora Studio · Construint el següent nivell.</p>
      </section>
    </div>
  );
}
