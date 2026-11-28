"use client";

import { useEffect, useRef } from "react";
import { TECH_TREE, type TechKind } from "@/data/techTree";
import { useLanguage } from "@/context/LanguageContext";

const KINDS: TechKind[] = ["lang", "fw", "tool", "own"];

/**
 * Árbol de tecnologías que va bajando: del tronco salen cuatro ramas (llenguatges, frontend, backend, devops)
 * y de cada rama cuelgan sus llenguatges, frameworks y eines. Las líneas se dibujan al entrar en pantalla
 * y por ellas baja un pulso continuo.
 */
export function TechTree() {
  const { t, tr } = useLanguage();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.18 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="tree">
      {/* leyenda */}
      <ul className="mb-12 flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label={t("tech.legend")}>
        {KINDS.map((k) => (
          <li key={k} className="label flex items-center gap-2 text-dim"><span className={`tn-dot tn-${k}`} />{t(`tech.kind.${k}`)}</li>
        ))}
      </ul>

      {/* raíz */}
      <div className="flex justify-center">
        <div className="tree-root hud">
          <span className="label text-neon-violet">Aniol</span>
          <span className="display text-4xl sm:text-5xl">Stack</span>
        </div>
      </div>
      <div className="tree-stem" aria-hidden><i className="tree-pulse" /></div>

      {/* ramas */}
      <div className="tree-cols">
        {TECH_TREE.map((branch, c) => (
          <section key={branch.id} className="tree-col" style={{ "--c": c } as React.CSSProperties}>
            <div className="tree-top" aria-hidden />
            <header className="tree-branch">
              <p className="label text-neon-violet">0{c + 1}</p>
              <h3 className="display text-3xl sm:text-4xl">{tr(`tech.cat.${branch.title}`, branch.title)}</h3>
              <p className="mt-1 text-sm text-dim">{branch.subtitle.split(" · ").map((l) => tr(`tech.lang.${l}`, l)).join(" · ")}</p>
            </header>
            <ul className="tree-leaves">
              <span className="tree-trunk" aria-hidden><i className="tree-pulse" /></span>
              {branch.nodes.map((n, i) => (
                <li key={n.name} className="tree-leaf" style={{ "--i": i } as React.CSSProperties}>
                  <span className="tree-tick" aria-hidden />
                  <span className={`tn tn-${n.kind}`}>
                    <b>{tr(`tech.lang.${n.name}`, n.name)}</b>
                    {n.note && <small>{n.note}</small>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}