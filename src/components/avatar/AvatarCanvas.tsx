"use client";

import { useEffect, useState } from "react";
import { EMOJI_ANCHOR, SLOT_ORDER, partArt } from "./parts";

/**
 * Catálogo del personaje, leído de /public/avatar/manifest.json + /public/avatar/figures/<figura>.json.
 * Cada pieza tiene "image": null (se dibuja el vector) o la ruta de un PNG propio.
 */
interface CatalogPart { sku: string; slot: string; z?: number; image?: string | null }
interface Catalog {
  width: number; height: number; layers: Record<string, number>; images: Record<string, string>; parts: Map<string, CatalogPart>;
}
const FALLBACK: Catalog = { width: 300, height: 460, layers: {}, images: {}, parts: new Map() };

let catalogPromise: Promise<Catalog> | null = null;
function loadCatalog(): Promise<Catalog> {
  catalogPromise ??= (async () => {
    const index = await fetch("/avatar/manifest.json").then((r) => r.json());
    const files: { parts?: CatalogPart[] }[] = await Promise.all(
      (index.figures ?? []).map((f: { file: string }) => fetch(f.file).then((r) => r.json()).catch(() => ({ parts: [] }))),
    );
    const parts = new Map<string, CatalogPart>();
    for (const f of files) for (const p of f.parts ?? []) parts.set(p.sku, p);
    return { width: index.canvas?.width ?? 300, height: index.canvas?.height ?? 460, layers: index.layers ?? {}, images: index.extraImages ?? {}, parts };
  })().catch(() => FALLBACK);
  return catalogPromise;
}

/** Apila las capas del personaje. `icons` da el icono de los objetos comprados (sin arte propio). `crop="head"` enseña solo cabeza y hombros. */
export function AvatarCanvas({ equipped, icons = {}, className = "", crop }: { equipped: Record<string, string>; icons?: Record<string, string>; className?: string; crop?: "head" }) {
  const [cat, setCat] = useState<Catalog>(FALLBACK);
  useEffect(() => { let on = true; loadCatalog().then((c) => on && setCat(c)); return () => { on = false; }; }, []);

  const eff: Record<string, string> = { head: "fig-head-gegant", body: "fig-body-gegant", ...equipped };
  const order = [...SLOT_ORDER].sort((a, b) => (cat.layers[a] ?? SLOT_ORDER.indexOf(a) * 10) - (cat.layers[b] ?? SLOT_ORDER.indexOf(b) * 10));
  const viewBox = crop === "head" ? "70 30 160 190" : `0 0 ${cat.width} ${cat.height}`;

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label="El teu personatge">
      {!crop && <ellipse cx="150" cy="452" rx="96" ry="8" fill="#000" opacity=".35" />}
      {order.map((slot) => {
        const sku = eff[slot];
        if (!sku) return null;
        const png = cat.parts.get(sku)?.image || cat.images[sku];
        if (png) return <image key={slot} href={png} x="0" y="0" width={cat.width} height={cat.height} />;
        const art = partArt(sku);
        if (art) return <g key={slot}>{art.node}</g>;
        const a = EMOJI_ANCHOR[slot];
        return a ? <text key={slot} x={a.x} y={a.y} fontSize={a.size} textAnchor="middle" dominantBaseline="central">{icons[sku] || "✦"}</text> : null;
      })}
    </svg>
  );
}
