"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

const RED = "rgb(var(--violet))";
const BLUE = "rgb(var(--blue))";
const GREEN = "rgb(var(--cyan))";
const AMBER = "rgb(var(--amber))";
const PAPER = "rgb(var(--text))";
const INK = "rgb(var(--bg))";
const LINE = "rgb(255 255 255 / 0.14)";

/* ------- Escenas: ilustraciones planas, dibujadas con la paleta de la web ------- */
export function SceneWeb() {
  return (
    <g>
      <rect x="50" y="46" width="540" height="350" fill="rgb(var(--surface))" stroke={LINE} strokeWidth="2" />
      <rect x="50" y="46" width="540" height="34" fill="rgb(var(--surface-2))" />
      {[0, 1, 2].map((i) => <circle key={i} cx={70 + i * 18} cy="63" r="5" fill={[RED, AMBER, GREEN][i]} />)}
      <rect x="400" y="56" width="170" height="14" fill={LINE} />
      <rect x="76" y="104" width="190" height="22" fill={PAPER} />
      <rect x="76" y="134" width="260" height="22" fill={RED} />
      <rect x="76" y="172" width="210" height="8" fill={LINE} />
      <rect x="76" y="188" width="170" height="8" fill={LINE} />
      <rect x="76" y="214" width="96" height="30" fill={RED} />
      <path d="M150 240l0 26 7-6 5 12 6-3-5-11 9-1z" fill={PAPER} stroke={INK} strokeWidth="2" style={{ animation: "scene-cursor 3.6s ease-in-out infinite" }} />
      <rect x="182" y="214" width="96" height="30" fill="none" stroke={PAPER} strokeWidth="2" />
      <rect x="360" y="100" width="204" height="150" fill="rgb(var(--surface-2))" />
      <path d="M360 250l60-70 50 40 40-50 54 80z" fill={BLUE} opacity="0.85" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={76 + i * 170} y="278" width="150" height="96" fill="rgb(var(--surface-2))" />
          <rect x={86 + i * 170} y="288" width="60" height="48" fill={[RED, GREEN, AMBER][i]} />
          <rect x={86 + i * 170} y="346" width="110" height="8" fill={LINE} />
        </g>
      ))}
    </g>
  );
}

function SceneTiles() {
  const lanes = [RED, BLUE, GREEN, AMBER];
  return (
    <g>
      {lanes.map((c, i) => (
        <g key={i}>
          <rect x={90 + i * 118} y="30" width="106" height="380" fill="rgb(255 255 255 / 0.04)" />
          <rect x={90 + i * 118} y="338" width="106" height="52" fill={c} opacity="0.16" />
        </g>
      ))}
      <rect x="90" y="362" width="460" height="4" fill={PAPER} />
      <g style={{ animation: "scene-fall 2.4s linear infinite" }}>
        <rect x="96" y="250" width="94" height="52" fill={RED} />
        <rect x="332" y="190" width="94" height="52" fill={GREEN} />
        <rect x="450" y="94" width="94" height="52" fill={AMBER} />
        <rect x="214" y="68" width="94" height="170" fill={BLUE} />
        <rect x="226" y="78" width="70" height="6" fill="#fff" opacity="0.8" />
        {[110, 150, 190].map((y) => <path key={y} d={`M243 ${y + 8}l17-10 17 10`} fill="none" stroke="#fff" strokeWidth="3" opacity="0.6" />)}
      </g>
      <g style={{ animation: "scene-pulse 1.2s ease-in-out infinite" }}>
        <rect x="236" y="322" width="102" height="26" fill={INK} stroke={AMBER} strokeWidth="2" />
        <text x="287" y="341" textAnchor="middle" fontSize="15" fontWeight="700" fill={AMBER} style={{ fontFamily: "var(--font-display)", letterSpacing: "0.12em" }}>PERFECT</text>
      </g>
    </g>
  );
}

function SceneAvatar() {
  return (
    <g>
      <rect x="60" y="50" width="250" height="340" fill="rgb(var(--surface))" stroke={LINE} strokeWidth="2" />
      <ellipse cx="185" cy="368" rx="80" ry="10" fill="rgb(0 0 0 / 0.4)" />
      <path d="M120 366v-120q0-30 65-30t65 30v120z" fill={RED} />
      <circle cx="185" cy="170" r="46" fill="#f2c9a0" />
      <path d="M139 160q46-70 92 0z" fill={INK} />
      <path d="M150 110l35-48 35 48z" fill={AMBER} />
      <circle cx="170" cy="176" r="5" fill={INK} />
      <circle cx="200" cy="176" r="5" fill={INK} />
      <path d="M170 198q15 12 30 0" fill="none" stroke={INK} strokeWidth="4" />
      <rect x="340" y="50" width="240" height="340" fill="rgb(var(--surface))" stroke={LINE} strokeWidth="2" />
      {[RED, BLUE, GREEN, AMBER, PAPER, "rgb(var(--pink))"].map((c, i) => (
        <rect key={i} x={360 + (i % 3) * 70} y={74 + Math.floor(i / 3) * 70} width="56" height="56" fill={c} stroke={i === 0 ? PAPER : "none"} strokeWidth="3" />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="360" y={246 + i * 40} width="200" height="8" fill={LINE} />
          <rect x="360" y={246 + i * 40} width={[140, 90, 170][i]} height="8" fill={RED} />
          <rect x={354 + [140, 90, 170][i]} y={240 + i * 40} width="12" height="20" fill={PAPER} />
        </g>
      ))}
    </g>
  );
}

function SceneShop() {
  return (
    <g>
      <rect x="60" y="60" width="200" height="270" fill="rgb(var(--surface))" stroke={RED} strokeWidth="3" />
      <rect x="84" y="84" width="152" height="130" fill={BLUE} opacity="0.85" />
      <rect x="110" y="110" width="100" height="78" fill="none" stroke={PAPER} strokeWidth="6" />
      <rect x="84" y="232" width="110" height="10" fill={PAPER} />
      <rect x="84" y="252" width="70" height="8" fill={LINE} />
      <rect x="84" y="284" width="152" height="30" fill={RED} />
      {[0, 1, 2].map((s) => (
        <g key={s}>
          {[0, 1, 2, 3].slice(0, 4 - s).map((i) => (
            <g key={i}>
              <ellipse cx={380 + s * 90} cy={356 - i * 22} rx="44" ry="14" fill={AMBER} stroke={INK} strokeWidth="3" />
              <rect x={336 + s * 90} y={342 - i * 22} width="88" height="14" fill={AMBER} />
              <ellipse cx={380 + s * 90} cy={342 - i * 22} rx="44" ry="14" fill="#ffd45a" stroke={INK} strokeWidth="3" />
            </g>
          ))}
        </g>
      ))}
      <text x="380" y="210" fontSize="76" fontWeight="700" fill={PAPER} style={{ fontFamily: "var(--font-display)" }}>120</text>
      <text x="380" y="240" fontSize="18" fill={AMBER} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.3em" }}>NEXORA COINS</text>
    </g>
  );
}

function SceneCommunity() {
  const bar = (x: number, h: number, c: string, n: string) => (
    <g>
      <rect x={x} y={390 - h} width="80" height={h} fill={c} />
      <text x={x + 40} y={390 - h + 52} textAnchor="middle" fontSize="48" fontWeight="700" fill={INK} style={{ fontFamily: "var(--font-display)" }}>{n}</text>
    </g>
  );
  return (
    <g>
      <rect x="50" y="60" width="250" height="56" fill="rgb(var(--surface-2))" />
      <rect x="68" y="80" width="150" height="8" fill={PAPER} />
      <rect x="68" y="96" width="100" height="8" fill={LINE} />
      <rect x="100" y="140" width="200" height="56" fill={RED} />
      <rect x="118" y="160" width="130" height="8" fill="#fff" />
      <rect x="118" y="176" width="80" height="8" fill="#fff" opacity="0.6" />
      <rect x="50" y="220" width="230" height="56" fill="rgb(var(--surface-2))" />
      <rect x="68" y="240" width="170" height="8" fill={PAPER} />
      <rect x="68" y="256" width="60" height="8" fill={LINE} />
      <rect x="100" y="300" width="200" height="56" fill="rgb(var(--surface-2))" stroke={GREEN} strokeWidth="2" />
      <rect x="118" y="320" width="120" height="8" fill={GREEN} />
      {bar(340, 150, BLUE, "2")}
      {bar(430, 220, AMBER, "1")}
      {bar(520, 100, GREEN, "3")}
      <path d="M470 150l8 14 16 2-12 12 3 16-15-8-15 8 3-16-12-12 16-2z" fill={AMBER} transform="translate(-4 -34)" />
    </g>
  );
}

/* Els textos (títol, descripció, punts i botó) són a les traduccions: built.<n>.* */
const ITEMS = [
  { tag: "Next.js · React", c: "255 46 64", Scene: SceneWeb, cta: "home.rank.create", href: ROUTES.register },
  { tag: "Canvas 2D", c: "226 178 82", Scene: SceneTiles, cta: "common.playNow", href: "/games/santes-tiles" },
  { tag: "SVG · Canvas", c: "232 228 218", Scene: SceneAvatar, cta: "built.3.cta", href: "/avatar" },
  { tag: "Economia", c: "190 40 58", Scene: SceneShop, cta: "built.4.cta", href: ROUTES.shop },
  { tag: "Social", c: "255 112 138", Scene: SceneCommunity, cta: "home.hero.ranking", href: ROUTES.leaderboard },
] as const;

const AUTO_MS = 7000;
const CART = "polygon(0 16px, 16px 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%)";

/**
 * Lo construido en NEXORA como una consola: pantalla grande con la ilustración animada, ficha con lo que hace
 * cada cosa y un enlace directo, y debajo cinco cartuchos. El cartucho activo se llena como una barra de carga.
 * Se puede usar con ratón, con las flechas del teclado y se pausa al pasar por encima.
 */
export function BuiltExplorer() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % ITEMS.length), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, paused]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + ITEMS.length) % ITEMS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const item = ITEMS[active];
  const title = (n: number) => t(`built.${n + 1}.title`);
  const { Scene } = item;

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} style={{ "--c": item.c } as React.CSSProperties}>
      {/* consola */}
      <div className="hud grid border-2 border-fg/90 bg-panel lg:min-h-[560px] lg:grid-cols-[1.45fr_1fr]">
        <div className="relative flex items-center overflow-hidden border-b-2 border-fg/90 bg-void lg:border-b-0 lg:border-r-2">
          <div key={active} className="relative aspect-[640/440] w-full" style={{ animation: "crt-on 0.5s ease-out both" }}>
            <svg viewBox="0 0 640 440" className="h-full w-full" role="img" aria-label={title(active)}><Scene /></svg>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(0deg,rgb(0_0_0/0.18)_0_1px,transparent_1px_3px)]" />
          <span className="label absolute left-4 top-4 bg-void/90 px-2 py-1 text-[rgb(var(--c))]">{t("built.inPlay", { n: `0${active + 1}` })}</span>
          <span className="tag absolute bottom-4 right-4" style={{ borderColor: "rgb(var(--c))", color: "rgb(var(--c))" }}>{item.tag}</span>
        </div>

        <div className="flex flex-col p-7 sm:p-10">
          <p className="label text-dim">{t("built.cart", { n: `0${active + 1}` })}</p>
          <h3 key={`t${active}`} className="display mt-3 text-[clamp(3rem,5vw,4.8rem)]" style={{ animation: "fade-up 0.45s var(--ease-out) both" }}>{title(active)}</h3>
          <p key={`p${active}`} className="mt-4 text-lg text-dim" style={{ animation: "fade-up 0.55s var(--ease-out) both" }}>{t(`built.${active + 1}.text`)}</p>
          <ul key={`l${active}`} className="mt-7 space-y-3">
            {[1, 2, 3].map((n) => t(`built.${active + 1}.p${n}`)).map((pt, i) => (
              <li key={pt} className="flex gap-3" style={{ animation: `fade-up 0.5s var(--ease-out) ${0.15 + i * 0.1}s both` }}>
                <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 bg-[rgb(var(--c))]" />
                <span className="text-fg/85">{pt}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-9">
            <Link href={item.href} className="btn btn-primary">{t(item.cta)} <span aria-hidden>▸</span></Link>
          </div>
        </div>
      </div>

      {/* cartuchos */}
      <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label={t("team.inside.kicker")} onKeyDown={onKey}>
        {ITEMS.map((it, i) => {
          const on = i === active;
          return (
            <button
              key={it.tag}
              ref={(el) => { tabs.current[i] = el; }}
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              type="button"
              onClick={() => setActive(i)}
              className={`group relative text-left transition-transform duration-200 ${on ? "-translate-y-3" : "hover:-translate-y-1.5"}`}
            >
              <span className={`relative block h-[200px] overflow-hidden bg-panel2 transition-opacity ${on ? "opacity-100" : "opacity-70 group-hover:opacity-100"}`} style={{ clipPath: CART }}>
                <span className="absolute inset-x-0 top-0 h-2" style={{ background: `rgb(${it.c})` }} />
                <span className="absolute inset-x-3 bottom-9 top-5 flex flex-col justify-between bg-void p-3" style={{ boxShadow: on ? `inset 0 0 0 2px rgb(${it.c})` : "inset 0 0 0 1px rgb(255 255 255 / 0.12)" }}>
                  <span className="display text-5xl leading-none text-transparent" style={{ WebkitTextStroke: `1.5px rgb(${it.c})` }}>0{i + 1}</span>
                  <span className="display text-[1.6rem] leading-[0.95]">{title(i)}</span>
                </span>
                {/* el cartucho activo se "carga": barra que se llena hasta pasar al siguiente */}
                <span className="absolute inset-x-3 bottom-3 h-3 bg-white/10">
                  {on && (
                    <span
                      key={`bar${active}-${paused}`}
                      className="absolute inset-0 origin-left"
                      style={{ background: `rgb(${it.c})`, animation: paused ? undefined : `tab-progress ${AUTO_MS}ms linear forwards`, transform: paused ? "scaleX(0.5)" : undefined }}
                    />
                  )}
                </span>
              </span>
              {on && <span className="label mt-2 block text-center" style={{ color: `rgb(${it.c})` }}>{t("built.inserted")}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}