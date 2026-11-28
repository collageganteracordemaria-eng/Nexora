"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";

type Mission = {
  id: string; title: string; description: string; category: string; type: string;
  target: number; progress: number; rewardCoins: number; rewardXp: number;
  trophy: string; titleReward?: string; completed: boolean;
};
type MissionData = {
  level: number; xp: number; gamesPlayed: number; exPlays: number;
  unlockedTitles: string[]; completedCount: number; totalMissions: number; missions: Mission[];
};

export function MissionsPanel() {
  const { token } = useAuth();
  const [data, setData] = useState<MissionData | null>(null);
  const [error, setError] = useState("");
  const at = useAutoTranslate([...(data?.missions ?? []).flatMap((m) => [m.title, m.description, m.titleReward]), ...(data?.unlockedTitles ?? [])]);
  useEffect(() => {
    if (!token) return;
    api.get<MissionData>("/games/me/missions", { token }).then(setData).catch(() => setError("No se ha podido cargar tu progreso. Vuelve a intentarlo más tarde."));
  }, [token]);

  if (!token) return <div style={{ padding: 28, color: "#d5d9e5", textAlign: "center" }}>Inicia sesión para guardar tus misiones, títulos y trofeos.</div>;
  if (error) return <div style={{ padding: 28, color: "#fca5a5" }}>{error}</div>;
  if (!data) return <div style={{ padding: 28, color: "#aab2c5" }}>Cargando misiones…</div>;

  const groups = ["nivel", "inicio", "constancia", "puntuacion", "dominio", "records"];
  const labels: Record<string, string> = { nivel: "NIVELES", inicio: "PRIMEROS PASOS", constancia: "CONSTANCIA", puntuacion: "PUNTUACIÓN", dominio: "HABILIDAD", records: "RÉCORDS" };
  return (
    <div style={{ width: "100%", maxWidth: 980, margin: "0 auto", padding: "22px 18px", color: "#f5f7ff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "end", flexWrap: "wrap", marginBottom: 20 }}>
        <div><div style={{ color: "#8b9bb8", fontSize: 11, letterSpacing: 3, fontWeight: 800 }}>NEXORA · PROGRESO</div><h2 style={{ fontSize: 28, margin: "7px 0 4px" }}>Misiones y trofeos</h2><div style={{ color: "#aab2c5", fontSize: 13 }}>Completa retos, gana Nexora Coins y desbloquea títulos.</div></div>
        <div style={{ background: "#121b2b", border: "1px solid #26364e", borderRadius: 14, padding: "12px 18px", minWidth: 150 }}><div style={{ color: "#91a4c2", fontSize: 10, letterSpacing: 2 }}>NIVEL</div><strong style={{ fontSize: 27 }}>{data.level}</strong><div style={{ color: "#8c9ab1", fontSize: 11 }}>{data.completedCount}/{data.totalMissions} misiones</div></div>
      </div>
      <div style={{ background: "#101827", border: "1px solid #26364e", borderRadius: 14, padding: 15, marginBottom: 22, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <span style={{ color: "#b9c4d8", fontSize: 13 }}>Experiencia acumulada <strong style={{ color: "#fff" }}>{data.xp} XP</strong></span>
        <span style={{ color: "#b9c4d8", fontSize: 13 }}>Partidas <strong style={{ color: "#fff" }}>{data.gamesPlayed}</strong></span>
        <span style={{ color: "#b9c4d8", fontSize: 13 }}>Modo EX 2× <strong style={{ color: "#fff" }}>{data.exPlays}</strong></span>
      </div>
      {groups.map(group => {
        const items = data.missions.filter(m => m.category === group);
        if (!items.length) return null;
        return <section key={group} style={{ marginBottom: 24 }}><h3 style={{ color: "#91a4c2", fontSize: 11, letterSpacing: 2.2, margin: "0 0 10px" }}>{labels[group]}</h3><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(245px,1fr))", gap: 10 }}>
          {items.map(m => <article key={m.id} style={{ background: m.completed ? "linear-gradient(135deg,#142b2a,#121b2b)" : "#111a29", border: `1px solid ${m.completed ? "#27665c" : "#29374d"}`, borderRadius: 13, padding: 14, opacity: m.completed ? .92 : 1 }}>
            <div style={{ display: "flex", gap: 11, alignItems: "start" }}><div style={{ width: 42, height: 42, flex: "0 0 42px", display: "grid", placeItems: "center", background: "#1c2a40", borderRadius: 11, fontSize: 22 }}>{m.trophy}</div><div style={{ minWidth: 0, flex: 1 }}><div style={{ fontWeight: 800, fontSize: 14 }}>{at(m.title)}</div><div style={{ color: "#aab5c8", fontSize: 11, lineHeight: 1.5, marginTop: 4 }}>{at(m.description)}</div></div>{m.completed && <span style={{ color: "#70d8b5", fontSize: 10, fontWeight: 900 }}>✓</span>}</div>
            <div style={{ height: 5, background: "#263247", borderRadius: 8, margin: "13px 0 8px", overflow: "hidden" }}><div style={{ height: "100%", width: `${Math.min(100, m.progress / m.target * 100)}%`, background: m.completed ? "#55c9a5" : "#4d91e8", borderRadius: 8 }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, color: "#9caac0", fontSize: 10 }}><span>{m.completed ? "Completada" : `${m.progress.toLocaleString()} / ${m.target.toLocaleString()}`}</span><strong style={{ color: "#e5c56e" }}>🪙 {m.rewardCoins} NC</strong></div>
            {m.titleReward && <div style={{ color: "#a8b8d3", fontSize: 10, marginTop: 7 }}>Título: {at(m.titleReward)}</div>}
          </article>)}
        </div></section>;
      })}
      <section style={{ borderTop: "1px solid #29374d", paddingTop: 16 }}><h3 style={{ fontSize: 11, letterSpacing: 2, color: "#91a4c2" }}>TÍTULOS DESBLOQUEADOS</h3><div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{data.unlockedTitles.length ? data.unlockedTitles.map(title => <span key={title} style={{ border: "1px solid #3b5272", background: "#18263b", borderRadius: 20, padding: "7px 11px", fontSize: 11 }}>✦ {at(title)}</span>) : <span style={{ color: "#8492a9", fontSize: 12 }}>Completa misiones para conseguir tus primeros títulos.</span>}</div></section>
    </div>
  );
}