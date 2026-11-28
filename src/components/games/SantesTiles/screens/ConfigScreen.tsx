"use client";

import { useEffect, useState } from "react";
import styles from "../css/SantesTiles.module.css";
import { DEFAULT_KEYS, loadKeyConfig, saveKeyConfig, type KeyConfig } from "../storage/storage";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";

const LANE_LABELS = ['← (Esquerra)', '↓ (Centre)', '→ (Centre)', '↑ (Dreta)'];
const LANE_COLORS = ['#ff6f61', '#2dd4bf', '#9b8cf2', '#6ee7d9'];

function formatKeyLabel(key: string) {
  if (!key) return '—';
  const map: Record<string, string> = {
    ArrowLeft: '← Fletxa', ArrowRight: '→ Fletxa',
    ArrowUp: '↑ Fletxa', ArrowDown: '↓ Fletxa', ' ': 'Espai',
  };
  return map[key] || key.toUpperCase();
}

interface ConfigScreenProps {
  onBack: () => void;
}

export function ConfigScreen({ onBack }: ConfigScreenProps) {
  const { language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const [keyConfig, setKeyConfig] = useState<KeyConfig>(() => loadKeyConfig());
  const [listening, setListening] = useState<{ lane: number; slot: number } | null>(null);

useEffect(() => {
  if (!listening) return;
  const current = listening; // capturado como no-null para todo el closure

  function onKeyDown(e: KeyboardEvent) {
    e.preventDefault();
    if (e.key === 'Escape') { setListening(null); return; }
    setKeyConfig((prev) => {
      const next: KeyConfig = JSON.parse(JSON.stringify(prev));
      (['lane0', 'lane1', 'lane2', 'lane3'] as const).forEach((lane, idx) => {
        next[lane] = next[lane].map((k) =>
          k === e.key && !(idx === current.lane && next[lane].indexOf(k) === current.slot) ? '' : k
        );
      });
      next[('lane' + current.lane) as keyof KeyConfig][current.slot] = e.key;
      saveKeyConfig(next);
      return next;
    });
    setListening(null);
  }
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, [listening]);

  function reset() {
    const def = JSON.parse(JSON.stringify(DEFAULT_KEYS));
    setKeyConfig(def);
    saveKeyConfig(def);
  }

  return (
    <div className={styles.screenConfig}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>← {tr("TORNAR")}</button>
        <div className={styles.selectTitle}>{tr("CONFIGURACIÓ DE TECLES")}</div>
      </div>

      <div className={styles.configBody}>
        <div className={styles.configIntro}>
          {tr("Fes clic sobre una tecla i prem la nova tecla al teclat per canviar-la. Prem")} <kbd>Esc</kbd> {tr("per cancel·lar.")}
        </div>

        <div className={styles.configLanesPreview}>
          {[0, 1, 2, 3].map((lane) => (
            <div key={lane} className={styles.configLanePreview} style={{ borderColor: LANE_COLORS[lane] + '22', background: LANE_COLORS[lane] + '0f' }}>
              <span style={{ color: LANE_COLORS[lane] }}>●</span>
              <span>{(keyConfig[('lane' + lane) as keyof KeyConfig]).filter(Boolean).map(formatKeyLabel).join(' / ')}</span>
            </div>
          ))}
        </div>

        <div className={styles.configTableHeader}>
          <span>{tr("Carril")}</span><span>{tr("Tecla primària")}</span><span>{tr("Tecla secundària")}</span>
        </div>

        <div>
          {[0, 1, 2, 3].map((lane) => (
            <div key={lane} className={styles.configRow} style={{ borderLeft: `3px solid ${LANE_COLORS[lane]}` }}>
              <div className={styles.configLaneLabel}>{LANE_LABELS[lane]}</div>
              {[0, 1].map((slot) => {
                const key = (keyConfig[('lane' + lane) as keyof KeyConfig])[slot] || '';
                const isListening = listening?.lane === lane && listening?.slot === slot;
                return (
                  <button
                    key={slot}
                    className={`${styles.configKeyBtn} ${isListening ? styles.listening : ''}`}
                    onClick={() => setListening({ lane, slot })}
                  >
                    {isListening ? '...' : formatKeyLabel(key)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className={styles.configFooter}>
          <button className={styles.btnSecondary} onClick={reset}>↺ {tr("RESTAURAR PREDETERMINADES")}</button>
        </div>
      </div>
    </div>
  );
}