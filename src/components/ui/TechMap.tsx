"use client";

import { useEffect, useRef } from "react";
import { LOGO_BADGE_PATH, LOGO_N_PATH } from "@/components/ui/Logo";
import { TECH_MAP, type MapCat } from "@/data/techTree";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Árbol de tecnologías: del logo crece un tronco y de él salen las ramas (frontend, backend, dades, devops, atlas…).
 * De cada rama cuelgan los llenguatges y de cada llenguatge sus frameworks.
 * El árbol sigue tu posición en la página: se dibuja al bajar y se pliega al subir.
 */
const X = 750;
const W = 1500;
const RY = 100;
const TOP = 300;
const RH = 38;
const LG = 14;
const CG = 60;
const pw = (label: string) => label.length * 9.2 + 32;

interface Row { lang: string; fws: string[]; top: number; cy: number }
interface Block { cat: MapCat; s: 1 | -1; rows: Row[]; cy: number }

function layout(cats: MapCat[], s: 1 | -1): Block[] {
  let y = TOP;
  return cats.map((cat) => {
    const rows: Row[] = cat.langs.map(({ lang, fws }) => {
      const n = Math.ceil(fws.length / 2);
      const r = { lang, fws, top: y, cy: y + (n * RH) / 2 };
      y += n * RH + LG;
      return r;
    });
    const block = { cat, s, rows, cy: (rows[0].cy + rows[rows.length - 1].cy) / 2 };
    y += CG - LG;
    return block;
  });
}

const hz = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} C${x1 + (x2 - x1) / 2} ${y1},${x1 + (x2 - x1) / 2} ${y2},${x2} ${y2}`;

export function TechMap() {
  const { t, tr } = useLanguage();
  const ref = useRef<HTMLDivElement | null>(null);

  const blocks = [...layout(TECH_MAP.filter((c) => c.side === "l"), -1), ...layout(TECH_MAP.filter((c) => c.side === "r"), 1)];
  const H = Math.max(...blocks.map((b) => { const r = b.rows[b.rows.length - 1]; return r.top + Math.ceil(r.fws.length / 2) * RH; })) + 40;
  const trunkStart = RY + 80;
  const trunkEnd = Math.max(...blocks.map((b) => b.cy)) + 40;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const svg = root.querySelector("svg") as SVGSVGElement;
    const trunk = svg.querySelector<SVGPathElement>(".tm-trunk")!;
    const head = svg.querySelector<SVGCircleElement>(".tm-head")!;
    const els = Array.from(svg.querySelectorAll<SVGGElement>("[data-y]")).map((e) => ({ e, y: Number(e.dataset.y), on: false }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const r = svg.getBoundingClientRect();
      const reveal = still ? 1e9 : ((window.innerHeight * 0.86 - r.top) / r.height) * H;
      els.forEach((o) => {
        const v = o.y <= reveal;
        if (v !== o.on) { o.on = v; o.e.classList.toggle("on", v); }
      });
      const p = Math.max(0, Math.min(1, (reveal - trunkStart) / (trunkEnd - trunkStart)));
      trunk.style.strokeDashoffset = String(1 - p);
      head.setAttribute("cy", String(trunkStart + p * (trunkEnd - trunkStart)));
      head.style.opacity = p > 0 && p < 1 ? "1" : "0";
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [H, trunkEnd, trunkStart]);

  return (
    <div className="tm" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("tech.mapAria")}>
        <defs>
          <linearGradient id="tmtr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(255 46 64)" />
            <stop offset="1" stopColor="rgb(226 178 82)" />
          </linearGradient>
        </defs>
        <path d={`M${X} ${trunkStart} V${trunkEnd}`} stroke="#fff" strokeOpacity=".08" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path className="tm-trunk" pathLength={1} d={`M${X} ${trunkStart} V${trunkEnd}`} stroke="url(#tmtr)" strokeWidth="6" strokeLinecap="round" fill="none" style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
        <circle className="tm-head" cx={X} cy={trunkStart} r="9" fill="#fff" style={{ opacity: 0 }} />

        {blocks.map((b) => {
          const s = b.s;
          const col = `rgb(${b.cat.col})`;
          const cx = X + s * 165;
          const lx = X + s * 335;
          const catLabel = tr(`tech.cat.${b.cat.cat}`, b.cat.cat);
          const catW = Math.max(150, catLabel.length * 14 + 50);
          return (
            <g key={b.cat.cat + s}>
              <g className="tm-g" data-y={b.rows[0].top - 30}>
                <path className="tm-br tm-br-main" pathLength={1} d={`M${X} ${b.cy + 40} C${X + s * 30} ${b.cy + 40},${X + s * 40} ${b.cy},${X + s * 90} ${b.cy}`} stroke={col} />
                <circle className="tm-lf" cx={X} cy={b.cy + 40} r="6" fill={col} />
                <g className="tm-lf" style={{ "--d": "350ms" } as React.CSSProperties}>
                  <rect x={cx - catW / 2} y={b.cy - 23} width={catW} height="46" fill={col} />
                  <text x={cx} y={b.cy + 7} textAnchor="middle" className="tm-cat" fill={b.cat.ink}>{catLabel}</text>
                  {b.cat.own && <rect x={cx + catW / 2 - 4} y={b.cy - 27} width="10" height="10" fill="rgb(241 187 54)" />}
                </g>
              </g>

              {b.rows.map((r) => (
                <g key={b.cat.cat + r.lang} className="tm-g" data-y={r.top}>
                  <path className="tm-br" pathLength={1} d={hz(cx + s * (catW / 2), b.cy, lx - s * 65, r.cy)} stroke={col} style={{ "--d": "100ms" } as React.CSSProperties} />
                  <g className="tm-lf" style={{ "--d": "550ms" } as React.CSSProperties}>
                    <rect x={lx - 65} y={r.cy - 17} width="130" height="34" fill={col} fillOpacity=".2" stroke={col} strokeWidth="1.6" />
                    <text x={lx} y={r.cy + 5} textAnchor="middle" className="tm-lang">{tr(`tech.lang.${r.lang}`, r.lang)}</text>
                  </g>
                  {r.fws.map((f, i) => {
                    const c = i % 2;
                    const row = Math.floor(i / 2);
                    const w = pw(f);
                    const fx = X + s * (c ? 665 : 505);
                    const fy = r.top + row * RH + RH / 2;
                    const link = c ? `M${X + s * 505 + (s * pw(r.fws[i - 1])) / 2} ${fy} H${fx - (s * w) / 2}` : hz(lx + s * 65, r.cy, fx - (s * w) / 2, fy);
                    return (
                      <g key={f}>
                        <path className="tm-br" pathLength={1} d={link} stroke={col} strokeOpacity=".7" strokeWidth="1.6" style={{ "--d": `${750 + i * 110}ms` } as React.CSSProperties} />
                        <g className="tm-lf" style={{ "--d": `${950 + i * 110}ms` } as React.CSSProperties}>
                          <rect x={fx - w / 2} y={fy - 14} width={w} height="28" fill="#0b0b0d" />
                          <rect x={fx - w / 2} y={fy - 14} width={w} height="28" fill={col} fillOpacity=".12" stroke={col} />
                          <text x={fx} y={fy + 5} textAnchor="middle" className="tm-fw">{f}</text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              ))}
            </g>
          );
        })}

        {/* raíz: el logo de NEXORA */}
        <circle cx={X} cy={RY} r="66" fill="#0b0b0d" stroke="rgb(255 46 64)" strokeWidth="4" />
        <g transform={`translate(${X - 38} ${RY - 38}) scale(${76 / 60})`} shapeRendering="crispEdges">
          <path d={LOGO_BADGE_PATH} fill="rgb(255 46 64)" />
          <path d={LOGO_N_PATH} fill="#fff" />
          <rect x="50" y="0" width="5" height="5" fill="rgb(241 187 54)" />
        </g>
      </svg>
    </div>
  );
}