"use client";

import dynamic from "next/dynamic";
import { GameLoader } from "@/components/ui/Loaders";
const Gegants = dynamic(() => import("@/components/games/GegantsBros/GegantsBros"), { ssr: false, loading: () => <GameLoader title="Gegants Bros" /> });
const Santes = dynamic(() => import("@/components/games/SantesTiles/screens/SantesTiles"), { ssr: false, loading: () => <GameLoader title="Santes Tiles" /> });

export function GameStage({ slug }: { slug: string; title: string }) {
  if (slug === "memory") return null;
  if (slug === "gegants-runner") {
    return <div className="panel border border-dashed border-white/20 p-12 text-center"><p className="display text-4xl text-neon-violet">En desarrollo</p><p className="mt-3 text-dim">Este juego todavía no está disponible. Estamos trabajando en él.</p></div>;
  }
  if (slug === "gegants-bros") return <Gegants />;
  if (slug === "santes-tiles") return <Santes />;
  return (
    <div className="panel border-dashed p-16 text-center">
      <p className="display text-4xl text-neon-violet">En construcció</p>
      <p className="mt-2 text-dim">Aquest joc encara s&apos;està preparant. Torna aviat!</p>
    </div>
  );
}
