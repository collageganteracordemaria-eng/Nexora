"use client";

import Link from "next/link";
import { UPDATES, formatUpdateDate, updateTagClass, type UpdateView } from "@/data/update";
import { useLanguage } from "@/context/LanguageContext";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";

/** Agrupa les novetats (ja ordenades) per any, mantenint l'ordre. */
function groupByYear(items: UpdateView[]): Array<[string, UpdateView[]]> {
  const groups = new Map<string, UpdateView[]>();
  for (const u of items) groups.set(u.year, [...(groups.get(u.year) ?? []), u]);
  return Array.from(groups.entries());
}

export function NewsView() {
  const { t, pick, language } = useLanguage();
  const groups = groupByYear(UPDATES);

  return (
    <div>
      <PageHero
        kicker={t("home.updates.kicker")}
        accent="pink"
        title={<span className="text-grad">{t("home.updates.title")}</span>}
        text={t("news.text")}
      />
      <section className="mx-auto max-w-[1100px] px-5 py-14 sm:px-10">
        {groups.length === 0 && <p className="text-dim">{t("news.empty")}</p>}

        {groups.map(([year, items]) => (
          <div key={year} className="mb-12 last:mb-0">
            <div className="rule mb-6 flex items-center justify-between pt-3">
              <span className="label text-neon-violet">▸ {year}</span>
              <span className="label text-dim">{items.length} {t(items.length === 1 ? "news.one" : "news.many")}</span>
            </div>
            <ul className="space-y-4">
              {items.map((u, i) => {
                const changes = u.changes?.[language] ?? u.changes?.ca ?? [];
                return (
                  <Reveal as="li" key={u.id} delay={0.05 * i} className="panel glow-card grid items-start gap-x-6 gap-y-2 p-6 sm:grid-cols-[9rem_8rem_1fr]">
                    <span className="tech text-xl text-neon-cyan">{formatUpdateDate(u.date, language)}</span>
                    <span className={`tag w-fit ${updateTagClass(u.tag)}`}>{t(`upd.tag.${u.tag}`)}</span>
                    <div>
                      <h2 className="display text-3xl">{pick(u.title)}</h2>
                      <p className="mt-1 text-dim">{pick(u.description)}</p>
                      {changes.length > 0 && (
                        <ul className="mt-4 space-y-1.5 border-t border-line-2 pt-4 text-sm text-dim">
                          {changes.map((c) => (
                            <li key={c} className="flex gap-2"><span aria-hidden className="text-neon-violet">▸</span><span>{c}</span></li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="mt-10 text-center"><Link href="/games" className="btn btn-primary">{t("news.goGames")}</Link></div>
      </section>
    </div>
  );
}