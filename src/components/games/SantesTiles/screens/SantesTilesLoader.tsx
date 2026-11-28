"use client";

import dynamic from "next/dynamic";
import { GameLoader } from "@/components/ui/Loaders";

const SantesTiles = dynamic(
  () => import("@/components/games/SantesTiles/screens/SantesTiles"),
  {
    ssr: false,
    loading: () => <GameLoader title="Santes Tiles" />,
  }
);

export function SantesTilesLoader() {
  return <SantesTiles />;
}
