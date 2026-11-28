"use client";

import { COSMETICS } from "@/lib/cosmetics";

/** Previsualització d'un cosmètic a la botiga, dibuixada a partir del registre (no cal cap imatge). */
export function CosmeticPreview({ sku }: { sku: string }) {
  const def = COSMETICS[sku];
  if (!def) return null;

  if (def.slot === "theme") {
    const [bg, surface, accent] = def.swatch;
    return (
      <div className="flex h-full w-full items-center justify-center p-6" style={{ background: bg }}>
        <div className="w-full max-w-[220px] rounded-md border p-3" style={{ background: surface, borderColor: `${accent}55` }}>
          <div className="mb-3 h-2 w-16 rounded-full" style={{ background: accent }} />
          <div className="mb-1.5 h-1.5 w-full rounded-full bg-white/15" />
          <div className="mb-3 h-1.5 w-3/4 rounded-full bg-white/10" />
          <div className="flex gap-2">
            <span className="h-6 flex-1 rounded-sm" style={{ background: accent }} />
            <span className="h-6 flex-1 rounded-sm border" style={{ borderColor: `${accent}88` }} />
          </div>
        </div>
      </div>
    );
  }

  if (def.slot === "frame") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#101018]">
        <div className="nx-frame grid h-24 w-24 place-items-center overflow-hidden rounded-2xl bg-white/10 text-4xl" data-frame={def.id}>🙂</div>
      </div>
    );
  }

  return (
    <div className="nx-effect-demo relative flex h-full w-full items-center justify-center overflow-hidden bg-[#101018]">
      <span className="text-6xl" aria-hidden>{def.icon}</span>
      {[8, 22, 36, 50, 64, 78].map((left, i) => (
        <span key={left} style={{ left: `${left}%`, animationDelay: `${i * 0.4}s` }} />
      ))}
    </div>
  );
}