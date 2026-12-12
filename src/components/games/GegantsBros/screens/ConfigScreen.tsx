"use client";

import { useEffect, useState } from "react";
import styles from "../css/GegantsBros.module.css";
import { ACTIONS, DEFAULT_KEYS, DEFAULT_SETTINGS, keyLabel, normKey, type Action, type KeyMap, type Settings } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

interface Props {
  keys: KeyMap; settings: Settings;
  onKeys: (k: KeyMap) => void; onSettings: (s: Settings) => void; onResetProgress: () => void; onBack: () => void;
}

export function ConfigScreen({ keys, settings, onKeys, onSettings, onResetProgress, onBack }: Props) {
  const { language } = useLanguage();
  const tr = (v: string) => gameText(v, language);
  const [listening, setListening] = useState<{ action: Action; slot: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!listening) return;
    const cur = listening;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault(); e.stopPropagation();
      if (e.key === "Escape") { setListening(null); return; }
      const k = normKey(e.key), next: KeyMap = JSON.parse(JSON.stringify(keys));
      (Object.keys(next) as Action[]).forEach((a) => { next[a] = next[a].map((x, i) => (x === k && !(a === cur.action && i === cur.slot) ? "" : x)); });
      next[cur.action][cur.slot] = k;
      onKeys(next); setListening(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [listening, keys, onKeys]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onSettings({ ...settings, [k]: v });

  return (
    <div className={`${styles.screen} ${styles.panel}`}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>← {tr("TORNAR")}</button>
        <div className={styles.selectTitle}>{tr("CONFIGURACIÓ")}</div>
      </div>
      <div className={styles.scroll}>
        <div className={styles.configBody}>
          <div className={styles.cfgSection}>{tr("So")}</div>
          <label className={styles.sliderRow}><span>{tr("Música")}</span>
            <input type="range" min={0} max={100} value={Math.round(settings.music * 100)} onChange={(e) => set("music", +e.target.value / 100)} /><span>{Math.round(settings.music * 100)}%</span></label>
          <label className={styles.sliderRow}><span>{tr("Efectes")}</span>
            <input type="range" min={0} max={100} value={Math.round(settings.sfx * 100)} onChange={(e) => set("sfx", +e.target.value / 100)} /><span>{Math.round(settings.sfx * 100)}%</span></label>

          <div className={styles.cfgSection}>{tr("Pantalla")}</div>
          <div className={styles.sliderRow} style={{ gridTemplateColumns: "140px 1fr" }}><span>{tr("Tremolor de pantalla")}</span>
            <div className={styles.segBtns}>
              <button className={`${styles.btnSecondary} ${settings.shake ? styles.on : ""}`} onClick={() => set("shake", true)}>{tr("SÍ")}</button>
              <button className={`${styles.btnSecondary} ${!settings.shake ? styles.on : ""}`} onClick={() => set("shake", false)}>{tr("NO")}</button>
            </div></div>
          <div className={styles.sliderRow} style={{ gridTemplateColumns: "140px 1fr" }}><span>{tr("Controls tàctils")}</span>
            <div className={styles.segBtns}>
              {(["auto", "on", "off"] as const).map((v) => <button key={v} className={`${styles.btnSecondary} ${settings.touch === v ? styles.on : ""}`} onClick={() => set("touch", v)}>{v === "auto" ? tr("AUTO") : v === "on" ? tr("SEMPRE") : tr("MAI")}</button>)}
            </div></div>

          <div className={styles.cfgSection}>{tr("Teclat")}</div>
          <div className={styles.configIntro}>{tr("Fes clic sobre una tecla i prem la nova tecla al teclat. Prem")} <kbd>Esc</kbd> {tr("per cancel·lar.")}</div>
          {ACTIONS.map((a) => (
            <div key={a.id} className={styles.configRow}>
              <div className={styles.configLabel}>{tr(a.label)}<span className={styles.configHint}>{tr(a.hint)}</span></div>
              {[0, 1, 2].map((slot) => {
                const on = listening?.action === a.id && listening.slot === slot;
                return <button key={slot} className={`${styles.configKeyBtn} ${on ? styles.listening : ""}`} onClick={() => setListening({ action: a.id, slot })}>{on ? "..." : keyLabel(keys[a.id][slot])}</button>;
              })}
            </div>
          ))}
          <div className={styles.configFooter}>
            <button className={styles.btnSecondary} onClick={() => { onKeys(JSON.parse(JSON.stringify(DEFAULT_KEYS))); onSettings({ ...DEFAULT_SETTINGS }); }}>↺ {tr("RESTAURAR PREDETERMINADES")}</button>
            {confirmReset
              ? <button className={`${styles.btnSecondary} ${styles.btnDanger}`} onClick={() => { onResetProgress(); setConfirmReset(false); }}>{tr("SEGUR? ESBORRAR PROGRÉS")}</button>
              : <button className={`${styles.btnSecondary} ${styles.btnDanger}`} onClick={() => setConfirmReset(true)}>{tr("ESBORRAR PROGRÉS")}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
