import { PageHero } from "./PageHero";

export function Legal({ kicker, title, intro, sections }: { kicker: string; title: React.ReactNode; intro: string; sections: [string, string][] }) {
  return (
    <div>
      <PageHero kicker={kicker} accent="amber" title={title} text={intro} />
      <section className="mx-auto max-w-[900px] space-y-8 px-5 py-14 sm:px-10">
        {sections.map(([h, p]) => (
          <div key={h}><h2 className="display text-3xl text-neon-cyan">{h}</h2><p className="mt-2 text-lg leading-relaxed text-dim">{p}</p></div>
        ))}
      </section>
    </div>
  );
}
