"use client";

import styles from "../css/GegantsBros.module.css";

export function GameMenuScreen({ onBack, onTutorial, onConfig }: { onBack: () => void; onTutorial: () => void; onConfig: () => void }) {
  const items = [
    { label: "TUTORIAL", action: onTutorial, icon: "📖" },
    { label: "CONFIGURACIÓ", action: onConfig, icon: "⚙️" },
  ];

  return (
    <div className={`${styles.screen} ${styles.panel}`} style={{ display: "grid", placeItems: "center", padding: 24, background: "radial-gradient(circle at 50% 20%,#3b2856,#101329 70%)" }}>
      <div style={{ width: "min(100%,520px)", textAlign: "center" }}>
        <p style={{ color: "#d9bd73", letterSpacing: 4, fontSize: 12 }}>GEGANTS BROS · NEXORA</p>
        <h2 style={{ fontSize: "clamp(32px,7vw,54px)", fontWeight: 900, margin: "8px 0 24px" }}>MENÚ DEL JOC</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {items.map(item => (
            <button key={item.label} className={styles.btnPrimary} onClick={item.action} style={{ display: "flex", justifyContent: "center", gap: 12 }}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>
        <button className={styles.backBtn} onClick={onBack} style={{ marginTop: 22 }}>← TORNAR AL JOC</button>
      </div>
    </div>
  );
}
