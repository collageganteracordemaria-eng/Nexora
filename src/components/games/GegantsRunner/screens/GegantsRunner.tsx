"use client";

import { useState } from "react";
import s from "../css/GegantsRunner.module.css";
import { GIGANTS, RECORREGUTS, type GigantId } from "../data/data";
import type { RunnerResult } from "../engine/engine";
import GameScreen from "./GameScreen";
import GigantSelectScreen from "./GegantsSelectScreen";
import ResultScreen from "./ResultsScreen";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import TitleScreen from "./TitleScreen";

type Pantalla = "title" | "select" | "game" | "result";

interface Props {
  onExit?: () => void;
}

export default function GegantsRunner({ onExit }: Props) {
  const { token, user } = useAuth();
  const [pantalla, setPantalla] = useState<Pantalla>("title");
  const [gigantId, setGigantId] = useState<GigantId>("gegant");
  const [recorregutId, setRecorregutId] = useState<string>(RECORREGUTS[0].id);
  const [resultat, setResultat] = useState<RunnerResult | null>(null);
  const [partida, setPartida] = useState(0);

  const gigant = GIGANTS.find((g) => g.id === gigantId) ?? GIGANTS[0];
  const recorregut = RECORREGUTS.find((r) => r.id === recorregutId) ?? RECORREGUTS[0];

  const comencar = () => {
    setPartida((p) => p + 1);
    setPantalla("game");
  };

  return (
    <div className={s.root}>
      {pantalla === "title" && (
        <TitleScreen onPlay={() => setPantalla("select")} onExit={onExit} />
      )}

      {pantalla === "select" && (
        <GigantSelectScreen
          gigantId={gigantId}
          recorregutId={recorregutId}
          onGigant={setGigantId}
          onRecorregut={setRecorregutId}
          onStart={comencar}
          onBack={() => setPantalla("title")}
        />
      )}

      {pantalla === "game" && (
        <GameScreen
          key={partida}
          gigant={gigant}
          recorregut={recorregut}
          onGameOver={(r) => {
            setResultat(r);
            setPantalla("result");
            void api.post("/games/sessions", { gameSlug: "gegants-runner", score: r.puntuacio, metadata: { distance: r.distancia, candies: r.monedes } }, { token }).catch(() => undefined);
          }}
          onExit={() => setPantalla("select")}
        />
      )}

      {pantalla === "result" && resultat && (
        <ResultScreen
          resultat={resultat}
          gigant={gigant}
          recorregut={recorregut}
          onRetry={comencar}
          onChange={() => setPantalla("select")}
          onExit={onExit}
        />
      )}
    </div>
  );
}