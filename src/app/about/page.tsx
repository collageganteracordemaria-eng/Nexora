import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { ROUTES } from "@/lib/routes";

export const metadata = createPageMetadata({ title: "Sobre NEXORA", description: "Coneix NEXORA, un projecte independent de videojocs creats a Mataró i inspirats en la cultura popular catalana.", pathname: "/about" });

const VALUES = [
  ["01", "Identitat pròpia", "Cada joc neix amb una idea, una personalitat i un univers visual reconeixible."],
  ["02", "Accés senzill", "Jugar ha de ser tan fàcil com obrir una pàgina i començar. Sense barreres."],
  ["03", "Evolució constant", "Provem, escoltem i millorem. NEXORA està pensada per créixer amb nous jocs."],
] as const;

export default function AboutPage() {
  return (
    <div>
      <PageHero kicker="Qui som" accent="violet" image="/games/covers/santes-tiles.webp" title={<>Creem <span className="text-grad">móns</span><br />per jugar</>} text="NEXORA és una plataforma independent de videojocs fets a Mataró: ritme, gegants i molta festa.">
        <Link href={ROUTES.games} className="btn btn-primary">Descobrir els jocs</Link>
        <Link href={ROUTES.community} className="btn">Conèixer la comunitat</Link>
      </PageHero>
      <section className="mx-auto grid max-w-[1800px] gap-6 px-5 py-16 sm:px-10 md:grid-cols-3 xl:px-16">
        {VALUES.map(([n, t, d]) => (
          <article key={n} className="panel glow-card p-8">
            <span className="tech text-neon-cyan">{n}</span>
            <h3 className="display mt-6 text-4xl">{t}</h3>
            <p className="mt-3 text-dim">{d}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
