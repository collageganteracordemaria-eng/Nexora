"use client";

import styles from "../css/GegantsBros.module.css";
import { BASE } from "../data/sprites";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";
import { keyLabel, type KeyMap } from "../storage/storage";

const CARDS = (k: KeyMap) => {
  const f = (a: keyof KeyMap) => keyLabel(k[a][0]);
  return [
    { img: "chars/p-run-r1", t: "Moure i córrer", d: `${f("left")} / ${f("right")} per caminar · ${f("run")} per córrer més ràpid.` },
    { img: "chars/p-jump-r", t: "Saltar i doble salt", d: `${f("jump")} o ESPAI: mantén-lo per saltar més alt. A l'aire, torna a prémer-lo per un segon salt (màxim 2 seguits).` },
    { img: "objects/gralla-green", t: "Inventari", d: `Totes les gralles van a l'inventari (3 ranures), com els bolets de Mario. Usa-les amb ${f("slot1")}, ${f("slot2")} i ${f("slot3")}.` },
    { img: "objects/box", t: "Caixes ♪", d: "Pica-les des de sota: amaguen notes, cors i poders." },
    { img: "objects/money", t: "Notes", d: "Recull-les totes: amb el 70% guanyes una segona estrella." },
    { img: "objects/gralla-fire", t: "Gralla de foc", d: `${f("fire")} dispara boles de foc mentre la tens. Sona la seva cançó.` },
    { img: "objects/wings", t: "Ales d'àliga", d: `Mantén ${f("jump")} mentre caus per planejar. Dura uns 25 segons.` },
    { img: "objects/drum", t: "Tabal", d: `A l'aire, ${f("down")} fa un cop de tabal: l'ona de xoc trenca els enemics propers.` },
    { img: "objects/gralla-gold", t: "Gralla daurada", d: "Invencible 10 segons: els enemics cauen només de tocar-te." },
    { img: "objects/gralla-green", t: "Gralla verda", d: "Turbo: més velocitat i salt més alt durant 15 segons." },
    { img: "objects/gralla-purple", t: "Gralla lila", d: "Escut màgic: absorbeix el proper cop sense perdre poders." },
    { img: "objects/gralla-red", t: "Gralla vermella", d: "Mode gegant 12 segons: creixes i tombes tot el que toquis." },
    { img: "objects/heart", t: "Cors", d: "Tens fins a 5 cors. Caure al buit en costa un." },
    { img: "objects/box", t: "Les 4 gralles", d: "Cada nivell amaga les 4 gralles de colors. Recull-les totes = tercera estrella." },
    { img: "chars/dev-l1", t: "Diables i diablesses", d: "Caminen i algunes llancen guspires. Salta-les o trepitja-les." },
    { img: "chars/dr-l-open", t: "Dracs", d: "Volen i et llancen boles de foc. Trepitja'ls pel cap o crema'ls. Al nivell 4 sona la cançó del cap final!" },
    { img: "chars/p-pose", t: "Punts de control", d: "Passa per la senyera per guardar el progrés del nivell." },
  ];
};

export function TutorialScreen({ keys, onBack }: { keys: KeyMap; onBack: () => void }) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  return (
    <div className={`${styles.screen} ${styles.panel}`}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>← {tr("TORNAR")}</button>
        <div className={styles.selectTitle}>{tr("COM ES JUGA")}</div>
      </div>
      <div className={styles.scroll}>
        <p className={styles.configIntro} style={{ margin: "16px clamp(14px,3vw,34px)" }}>
          {tr("Arriba fins a la basílica de Santa Maria de cada nivell. Al nivell 4 t'espera el gran drac!")}
        </p>
        <div className={styles.tutGrid}>
          {CARDS(keys).map((c) => (
            <div key={c.t} className={styles.tutCard}>
              <img src={`${BASE}/${c.img}.webp`} alt="" draggable={false} />
              <div><b>{tr(c.t)}</b><span>{tr(c.d)}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
