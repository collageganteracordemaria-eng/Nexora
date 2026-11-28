"use client";

import { useEffect, useState } from "react";
import styles from "../css/SantesTiles.module.css";
import { AccountRequired } from "./AccountRequired";
import { SANTES_SONGS } from "../data/songs";
import { getProgress } from "../storage/storage";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type Row = { _id: string; userId: { _id: string; name: string } | null; bestScore: number; maxCombo: number; gamesPlayed: number };
type Tab = "global" | "mine";

function GlobalBoard() {
  const { token, user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api.get<Row[]>("/games/leaderboard", { token })
      .then((data) => alive && setRows(data))
      .catch((e) => alive && setError(e instanceof Error ? e.message : "No s'ha pogut carregar el rànquing."));
    return () => {
      alive = false;
    };
  }, [token]);

  if (error) return <p className={`${styles.pMsg} ${styles.pMsgErr}`}>{error}</p>;
  if (!rows) return <div><div className={styles.pSkel} /><div className={styles.pSkel} /><div className={styles.pSkel} /><div className={styles.pSkel} /></div>;
  if (rows.length === 0) {
    return (
      <div className={`${styles.leaderboardEmpty} ${styles.show}`}>
        <div className={styles.lbEmptyMark}>✦</div>
        <p>Encara no hi ha ningú al rànquing.</p>
        <p className={styles.lbEmptySub}>Juga una cançó i seràs el primer.</p>
      </div>
    );
  }

  return (
    <div className={styles.leaderboardWrap} style={{ margin: "12px 0 0" }}>
      <div className={`${styles.leaderboardHead} ${styles.lbRowGlobal}`}>
        <span>#</span><span>Jugador</span><span>Puntuació</span><span>Combo</span>
      </div>
      {rows.map((row, i) => (
        <div
          key={row._id}
          className={`${styles.lbRow} ${styles.lbRowGlobal} ${i === 0 ? styles.rank1 : i === 1 ? styles.rank2 : i === 2 ? styles.rank3 : ""} ${row.userId?._id === user?.id ? styles.lbRowMe : ""}`}
        >
          <span className={styles.lbRank}>{i + 1}</span>
          <span className={styles.lbSong}>{row.userId?.name ?? "Jugador"}{row.userId?._id === user?.id ? " (tu)" : ""}</span>
          <span className={styles.lbScore}>{row.bestScore.toLocaleString("es-ES")}</span>
          <span className={styles.lbStars}>×{row.maxCombo}</span>
        </div>
      ))}
    </div>
  );
}

function MineBoard() {
  const progress = getProgress();
  const rows = SANTES_SONGS
    .map((song) => ({ song, data: progress[song.id] }))
    .filter((r): r is { song: typeof r.song; data: NonNullable<typeof r.data> } => !!r.data && r.data.bestScore > 0)
    .sort((a, b) => b.data.bestScore - a.data.bestScore);

  if (rows.length === 0) {
    return (
      <div className={`${styles.leaderboardEmpty} ${styles.show}`}>
        <div className={styles.lbEmptyMark}>✦</div>
        <p>Encara no hi ha cap partida registrada.</p>
        <p className={styles.lbEmptySub}>Juga una cançó i el teu resultat apareixerà aquí.</p>
      </div>
    );
  }
  return (
    <div className={styles.leaderboardWrap} style={{ margin: "12px 0 0" }}>
      <div className={styles.leaderboardHead}><span>#</span><span>Cançó</span><span>Puntuació</span><span>Estrelles</span></div>
      {rows.map((r, i) => (
        <div key={r.song.id} className={`${styles.lbRow} ${i === 0 ? styles.rank1 : i === 1 ? styles.rank2 : i === 2 ? styles.rank3 : ""}`}>
          <span className={styles.lbRank}>{i + 1}</span>
          <span className={styles.lbSong}>{r.song.title}</span>
          <span className={styles.lbScore}>{r.data.bestScore.toLocaleString("es-ES")}</span>
          <span className={styles.lbStars}>{"★".repeat(r.data.stars)}{"☆".repeat(3 - r.data.stars)}</span>
        </div>
      ))}
    </div>
  );
}

function LeaderboardContent() {
  const [tab, setTab] = useState<Tab>("global");
  return (
    <div>
      <h2 className={styles.pTitle}>Rànquing</h2>
      <p className={styles.pSub}>Els millors jugadors de Santes Tiles</p>
      <div className={styles.pTabs} role="tablist">
        <button role="tab" aria-selected={tab === "global"} className={`${styles.pTab} ${tab === "global" ? styles.active : ""}`} onClick={() => setTab("global")}>Global</button>
        <button role="tab" aria-selected={tab === "mine"} className={`${styles.pTab} ${tab === "mine" ? styles.active : ""}`} onClick={() => setTab("mine")}>Les meves cançons</button>
      </div>
      {tab === "global" ? <GlobalBoard /> : <MineBoard />}
    </div>
  );
}

export function LeaderboardPanel() {
  return (
    <AccountRequired what="el rànquing">
      <LeaderboardContent />
    </AccountRequired>
  );
}
