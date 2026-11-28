"use client";

import { useEffect, useState } from "react";
import styles from "../css/SantesTiles.module.css";
import { AccountRequired } from "./AccountRequired";
import { getProgress, loadProfile, saveProfile, type ProfileData } from "../storage/storage";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/hooks/useEconomy";
import { SANTES_SONGS } from "../data/songs";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";
import { api } from "@/lib/api";

function ProfileContent() {
  const [profile, setProfile] = useState<ProfileData>({ name: "Jugador", since: "", plays: 0 });
  const { token, user } = useAuth();
  const [profilePhoto, setProfilePhoto] = useState(user?.avatarUrl || user?.avatar || "");
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const { data: wallet, loading } = useWallet(token);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api.get<{ profileAvatarUrl?: string; avatar?: string }>("/users/me", { token })
      .then((me) => { if (active) setProfilePhoto(me.profileAvatarUrl || me.avatar || user?.avatarUrl || user?.avatar || ""); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [token, user?.avatarUrl, user?.avatar]);

  const entries = Object.values(getProgress());
  const bestScore = entries.reduce((max, d) => Math.max(max, d.bestScore), 0);
  const totalStars = entries.reduce((sum, d) => sum + d.stars, 0);
  const xpTotal = (user?.xp || 0) + totalStars * 120 + profile.plays * 25;
  const level = Math.max(user?.level || 1, Math.floor(xpTotal / 500) + 1);
  const levelProgress = (xpTotal % 500) / 500 * 100;
  const songProgress = SANTES_SONGS.map((song) => ({ song, progress: getProgress()[song.id] || { stars: 0, bestScore: 0, exUnlocked: false } })).sort((a, b) => b.progress.bestScore - a.progress.bestScore);

  function handleNameChange(name: string) {
    const next = { ...profile, name };
    setProfile(next);
    saveProfile(next);
  }

  return (
    <div>
      <h2 className={styles.pTitle}>{tr("Perfil")}</h2>
      <p className={styles.pSub}>{tr("El teu progrés a Santes Tiles")}</p>

      <div className={styles.profileCard} style={{ margin: "16px 0 6px" }}>
        <div className={styles.profileSeal} style={{overflow:"hidden",padding:0}}>{profilePhoto ? <img src={profilePhoto} alt="Avatar" style={{width:"100%",height:"100%",objectFit:"cover"}} /> : profile.name.charAt(0).toUpperCase() || "J"}</div>
        <div className={styles.profileId}>
          <input className={styles.profileNameInput} value={profile.name} maxLength={18} aria-label="Nom de jugador" onChange={(e) => handleNameChange(e.target.value)} />
          <div className={styles.profileSince}>{tr("Membre des de")} {profile.since || "—"}</div>
        </div>
        <span className={styles.pBalance} style={{ margin: 0 }}>◈ {loading ? "…" : (wallet?.balance ?? 0).toLocaleString("es-ES")} NC</span>
      </div>

      <div style={{margin:"10px 0 16px",padding:"12px 14px",borderRadius:12,background:"rgba(139,92,246,.09)",border:"1px solid rgba(139,92,246,.22)"}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,fontWeight:800,letterSpacing:".08em"}}><span>{tr("NIVEL")} {level}</span><span>{Math.round(xpTotal % 500)} / 500 XP</span></div>
        <div style={{height:7,marginTop:8,background:"rgba(255,255,255,.1)",borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${levelProgress}%`,background:"linear-gradient(90deg,#8b5cf6,#22d3ee)",borderRadius:99,transition:"width .3s"}} /></div>
      </div>

      <div className={styles.profileStats} style={{ margin: "14px 0" }}>
        <div className={styles.pstat}><div className={styles.pstatVal}>{profile.plays}</div><div className={styles.pstatLbl}>{tr("Partides")}</div></div>
        <div className={styles.pstat}><div className={styles.pstatVal}>{bestScore.toLocaleString("es-ES")}</div><div className={styles.pstatLbl}>{tr("Millor puntuació")}</div></div>
        <div className={styles.pstat}><div className={styles.pstatVal}>{totalStars}</div><div className={styles.pstatLbl}>{tr("Estrelles")}</div></div>
      </div>

      <section className={styles.pSection}>
        <div className={styles.songProfileHeader}><div><h3>{tr("Les meves cançons")}</h3><p>El teu historial i els teus millors resultats a cada tema.</p></div><span>{SANTES_SONGS.length} TEMES</span></div>
        <div className={styles.profileSongsGrid}>
          {songProgress.map(({ song, progress }) => (
            <article className={styles.profileSongCard} key={song.id}>
              <div className={styles.profileSongCover} style={{ backgroundImage: `linear-gradient(0deg,rgba(5,8,14,.94),rgba(5,8,14,.05) 78%),url("${song.bgImage}")` }}>
                <span className={styles.profileSongStars}>{[1, 2, 3].map((star) => <span key={star} className={progress.stars >= star ? styles.profileSongStarOn : styles.profileSongStarOff}>★</span>)}</span>
                {progress.exUnlocked && <span className={styles.profileSongEx}>EX 2×</span>}
                <strong>{song.title}</strong>
              </div>
              <div className={styles.profileSongMeta}><span>RÉCORD PERSONAL</span><strong>{progress.bestScore.toLocaleString("es-ES")} pts</strong></div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.pSection}>
        <h3>Inventari global</h3>
        {loading ? (
          <div className={styles.pSkel} />
        ) : wallet?.inventory.length ? (
          <div className={styles.invWrap}>
            {wallet.inventory.map((item) => (
              <span key={item._id} className={styles.invChip}>{item.name} ×{item.quantity}</span>
            ))}
          </div>
        ) : (
          <p className={styles.pSub} style={{ textTransform: "none", letterSpacing: 0, marginTop: 8 }}>Encara no tens cap objecte. Visita la botiga per començar.</p>
        )}
      </section>
    </div>
  );
}

export function ProfilePanel() {
  return (
    <AccountRequired what="el teu perfil">
      <ProfileContent />
    </AccountRequired>
  );
}
