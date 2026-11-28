"use client";

import { useEffect, useState } from "react";
import { BootWord, SegBar } from "@/components/ui/Boot";
import { Logo } from "@/components/ui/Logo";
import { useLanguage } from "@/context/LanguageContext";

const LOG = [
  { at: 4, key: "splash.log1" },
  { at: 24, key: "splash.log2" },
  { at: 46, key: "splash.log3" },
  { at: 68, key: "splash.log4" },
  { at: 90, key: "splash.log5" },
];

/**
 * Pantalla de carga inicial. Va en el HTML del servidor (se ve antes de cargar ningún JS).
 * Es una mini-partida: seis notas van acertando las letras de NEXORA mientras se "arranca"
 * la plataforma línea a línea; al final un panel rojo cubre la pantalla y todo sube como una cortina.
 * El mismo lenguaje (logo + letras + barra) se usa en el resto de cargas de la web.
 */
export function Splash() {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("nexora:booted") === "1";
      sessionStorage.setItem("nexora:booted", "1");
    } catch {
      /* sin sessionStorage: se muestra completa */
    }
    const minMs = seen ? 900 : 2600;
    const t0 = performance.now();
    let fontsReady = false;
    let finished = false;
    const fonts: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => {
      fontsReady = true;
    });

    const tick = setInterval(() => {
      const elapsed = performance.now() - t0;
      if (elapsed >= minMs && fontsReady) {
        if (!finished) {
          finished = true;
          setProgress(100);
          setTimeout(() => setDone(true), seen ? 200 : 500);
        }
        return;
      }
      setProgress(Math.min(97, (elapsed / minMs) * 97));
    }, 40);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setGone(true), 1450);
    return () => clearTimeout(timer);
  }, [done]);

  if (gone) return null;

  const pct = Math.round(progress);
  const lit = Math.min(6, Math.floor((progress / 100) * 6.02));
  const score = lit * 300 * Math.max(1, lit);
  const shown = LOG.filter((l) => progress >= l.at);

  return (
    <div className="splash" data-done={done} role="status" aria-label={t("splash.aria")}>
      <span className="splash-corner tl" aria-hidden />
      <span className="splash-corner tr" aria-hidden />
      <span className="splash-corner bl" aria-hidden />
      <span className="splash-corner br" aria-hidden />

      <div className="splash-meta">
        <span>{t("splash.platform")}</span>
        <span>{t("splash.place")}</span>
      </div>

      <div className="splash-center">
        <Logo className="h-16 w-16 sm:h-20 sm:w-20" />
        <BootWord lit={lit} />
        <p className="label text-dim">{t("splash.press")} <span className="blink text-neon-violet">▶</span></p>
      </div>

      <div className="splash-bottom">
        <p className="splash-log" aria-hidden>
          {shown.map((l, i) => {
            const last = i === shown.length - 1 && progress < 100;
            return (
              <span key={l.key} className="block">
                {"> "}{t(l.key)} {last ? <span className="cur" /> : <span className="ok">[ok]</span>}
              </span>
            );
          })}
          {progress >= 100 && <span className="block">{"> "}{t("splash.ready")} <span className="ok">[ok]</span></span>}
        </p>
        <div className="splash-stats" aria-hidden>
          <p className="label text-dim">{t("splash.score")} {String(score).padStart(6, "0")}</p>
          <p className="splash-combo">{lit > 1 ? `COMBO ×${lit}` : "\u00A0"}</p>
          <p className="splash-count">{String(pct).padStart(2, "0")}<small>%</small></p>
        </div>
      </div>

      <div className="splash-bar" aria-hidden>
        <SegBar progress={progress} segments={48} />
      </div>

      <div className="splash-sheet" aria-hidden />
    </div>
  );
}