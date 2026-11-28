"use client";

import styles from "../css/SantesTiles.module.css";
import { AccountRequired } from "./AccountRequired";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";
import { useStore } from "@/hooks/useEconomy";
import { Spinner } from "@/components/ui/Loaders";
import { useEffect, useState } from "react";

function ShopContent() {
  const { token } = useAuth();
  const { t, language } = useLanguage();
  const tr = (value: string) => gameText(value, language);
  const { products, balance, inventory, loading, busy, message, buy, refresh } = useStore(token, { ok: t("purchaseOk"), insufficient: t("insufficient") });
  const [activeTheme, setActiveTheme] = useState("default");
  useEffect(() => { const stored = localStorage.getItem("santes_theme") || "default"; setActiveTheme(stored === "gold" || stored === "forest" ? `santes-theme-${stored}` : "default"); }, []);
  const ownedThemes = inventory.filter((item) => item.sku?.startsWith("santes-theme-"));
  function activateTheme(sku: string) { const theme = sku === "default" ? "default" : sku.replace("santes-theme-", ""); localStorage.setItem("santes_theme", theme); setActiveTheme(sku); window.dispatchEvent(new Event("santes:theme")); }

  const gameProducts = products.filter((product) => product.game === "santes-tiles");

  return (
    <div>
      <h2 className={styles.pTitle}>{t("shop")} NEXORA</h2>
      <p className={styles.pSub}>{tr("Desbloqueja cançons i activa nous estils per al tauler.")}</p>
      <span className={styles.pBalance}>◈ {balance === null ? "…" : balance.toLocaleString("es-ES")} NC</span>

      {message && (
        <p role="status" className={`${styles.pMsg} ${message.kind === "error" ? styles.pMsgErr : ""}`}>{message.text}</p>
      )}

      <section style={{margin:"18px 0",padding:16,border:"1px solid rgba(201,168,91,.25)",borderRadius:14}}>
        <h3 style={{fontWeight:800,letterSpacing:".08em"}}>{tr("ESTILO DEL TABLERO")}</h3>
        <p className={styles.pSub}>{tr("Los estilos comprados se pueden activar y cambiar cuando quieras.")}</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:12}}>
          <button className={styles.pBuy} onClick={()=>activateTheme("default")}>{tr("Clàssic")} {activeTheme==="default"?"✓":""}</button>
          {ownedThemes.map(item=><button key={item.sku} className={styles.pBuy} onClick={()=>activateTheme(item.sku)}>{item.name} {activeTheme===item.sku?"✓":tr("Activar")}</button>)}
        </div>
      </section>
      <div className={styles.pGrid}>
        {loading
          ? [0, 1, 2].map((i) => <div key={i} className={styles.pSkelCard} />)
          : gameProducts.map((p) => (
              <article key={p.sku} className={styles.pCard}>
                <div className={styles.pCardIcon} style={{overflow:"hidden",padding:0,background:"radial-gradient(circle at 50% 35%,rgba(139,92,246,.34),rgba(7,10,22,.96) 72%)"}}><img src={p.imageUrl || `/images/store/products/${p.sku}.svg`} alt={p.name} style={{width:"100%",height:"100%",objectFit:"cover"}} loading="lazy" onError={(event)=>{event.currentTarget.onerror=null;event.currentTarget.src="/images/store/products/default-product.svg";}} /></div>
                <h3 className={styles.pCardName}>{p.name}</h3>
                <p className={styles.pCardDesc}>{p.description}</p>
                <div className={styles.pBuyRow}>
                  <b className={styles.pPrice}>◈ {p.priceNC} NC</b>
                  {p.category === "game-theme" && inventory.some(i => i.sku === p.sku && i.quantity > 0) ? <button className={styles.pBuy} onClick={() => activateTheme(p.sku)}>{activeTheme === p.sku ? "✓ Activado" : "Activar"}</button> : <button className={styles.pBuy} disabled={busy !== null || inventory.some(i => i.sku === p.sku && i.quantity > 0)} onClick={async () => { await buy(p.sku); await refresh(); }}>{busy === p.sku ? <Spinner /> : inventory.some(i => i.sku === p.sku && i.quantity > 0) ? "Desbloqueada" : t("buy")}</button>}
                </div>
              </article>
            ))}
      </div>
    </div>
  );
}

export function ShopPanel() {
  return (
    <AccountRequired what="la botiga">
      <ShopContent />
    </AccountRequired>
  );
}
