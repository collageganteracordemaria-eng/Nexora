"use client";

import { useEffect, useState } from "react";
import styles from "../css/SantesTiles.module.css";
import { AccountRequired } from "./AccountRequired";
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

const GROUPS = ["nivel", "inicio", "constancia", "puntuacion", "dominio", "records"];
const LABELS: Record<string, string> = {
  nivel: "NIVELES", inicio: "PRIMEROS PASOS", constancia: "CONSTANCIA",
  puntuacion: "PUNTUACIÓN", dominio: "HABILIDAD", records: "RÉCORDS",
};

function MissionsContent() {
  const { token } = useAuth();
  const [data, setData] = useState<MissionData | null>(null);
  const [error, setError] = useState("");
  const at = useAutoTranslate([
    ...(data?.missions ?? []).flatMap((m) => [m.title, m.description, m.titleReward]),
    ...(data?.unlockedTitles ?? []),
  ]);

  useEffect(() => {
    if (!token) return;
    api.get<MissionData>("/games/me/missions", { token })
      .then(setData)
      .catch(() => setError("No se ha podido cargar tu progreso. Vuelve a intentarlo más tarde."));
  }, [token]);

  if (error) return <p className={`${styles.pMsg} ${styles.pMsgErr}`}>{error}</p>;
  if (!data) {
    return (
      <div>
        <div className={styles.pSkel} />
        <div className={styles.pSkel} />
        <div className={styles.pSkel} />
      </div>
    );
  }

  const pct = data.totalMissions > 0 ? Math.round((data.completedCount / data.totalMissions) * 100) : 0;

  return (
    <div className={styles.mWrap}>
      <div className={styles.mHeader}>
        <div className={styles.mHeaderText}>
          <h2 className={styles.pTitle}>Misiones y trofeos</h2>
          <p className={styles.pSub}>Completa retos, gana Nexora Coins y desbloquea títulos.</p>
        </div>
        <div className={styles.mLevel}>
          <span className={styles.mLevelLbl}>NIVEL</span>
          <strong className={styles.mLevelVal}>{data.level}</strong>
          <span className={styles.mLevelSub}>{data.completedCount}/{data.totalMissions} misiones</span>
        </div>
      </div>

      <div className={styles.mStats}>
        <div className={styles.pstat}><div className={styles.pstatVal}>{data.xp.toLocaleString()}</div><div className={styles.pstatLbl}>XP</div></div>
        <div className={styles.pstat}><div className={styles.pstatVal}>{data.gamesPlayed.toLocaleString()}</div><div className={styles.pstatLbl}>Partidas</div></div>
        <div className={styles.pstat}><div className={styles.pstatVal}>{data.exPlays.toLocaleString()}</div><div className={styles.pstatLbl}>Modo EX</div></div>
        <div className={styles.pstat}><div className={styles.pstatVal}>{pct}%</div><div className={styles.pstatLbl}>Completado</div></div>
      </div>

      {GROUPS.map((group) => {
        const items = data.missions.filter((m) => m.category === group);
        if (!items.length) return null;
        return (
          <section key={group} className={styles.mGroup}>
            <h3 className={styles.mGroupTitle}>{LABELS[group]}</h3>
            <div className={styles.mGrid}>
              {items.map((m) => {
                const progress = m.target > 0 ? Math.min(100, (m.progress / m.target) * 100) : 0;
                return (
                  <article key={m.id} className={`${styles.mCard} ${m.completed ? styles.mCardDone : ""}`}>
                    <div className={styles.mTop}>
                      <div className={styles.mIcon}>{m.trophy}</div>
                      <div className={styles.mBody}>
                        <div className={styles.mName}>{at(m.title)}</div>
                        <div className={styles.mDesc}>{at(m.description)}</div>
                      </div>
                      {m.completed && <span className={styles.mCheck} aria-label="Completada">✓</span>}
                    </div>
                    <div className={styles.mBar}><div className={styles.mBarFill} style={{ width: `${progress}%` }} /></div>
                    <div className={styles.mFoot}>
                      <span>{m.completed ? "Completada" : `${m.progress.toLocaleString()} / ${m.target.toLocaleString()}`}</span>
                      <strong className={styles.mReward}>◈ {m.rewardCoins} NC</strong>
                    </div>
                    {m.titleReward && <div className={styles.mTitleReward}>Título: {at(m.titleReward)}</div>}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className={styles.pSection}>
        <h3>Títulos desbloqueados</h3>
        <div className={styles.invWrap}>
          {data.unlockedTitles.length
            ? data.unlockedTitles.map((title) => <span key={title} className={styles.invChip}>✦ {at(title)}</span>)
            : <span className={styles.mEmpty}>Completa misiones para conseguir tus primeros títulos.</span>}
        </div>
      </section>
    </div>
  );
}

export function MissionsPanel() {
  return (
    <AccountRequired what="les teves missions, títols i trofeus">
      <MissionsContent />
    </AccountRequired>
  );
}