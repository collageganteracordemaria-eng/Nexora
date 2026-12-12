
"use client";

import styles from "../../SantesTiles/css/SantesTiles.module.css";
import { AccountRequired } from "../../SantesTiles/screens/AccountRequired";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { gameText } from "@/lib/game-i18n";
import { useStore } from "@/hooks/useEconomy";
import { Spinner } from "@/components/ui/Loaders";

function ShopContent() {
  const { token } = useAuth();
  const { t, language } = useLanguage();

  const tr = (value: string) => gameText(value, language);

  const {
    products,
    balance,
    inventory,
    loading,
    busy,
    message,
    buy,
    refresh,
  } = useStore(token, {
    ok: t("purchaseOk"),
    insufficient: t("insufficient"),
  });

  // Catálogo exclusivo de Gegants Bros.
  const gameProducts = products.filter(
    (product) => product.game === "gegants-bros"
  );

  console.log("[GEGANTS BROS SHOP]", gameProducts);

  const isOwned = (sku: string) =>
    inventory.some((item) => item.sku === sku && item.quantity > 0);

  return (
    <div className={styles.shopPanel}>
      <header>
        <h2 className={styles.pTitle}>
          {tr("BOTIGA")} · GEGANTS BROS
        </h2>

        <p className={styles.pSub}>
          {tr("Desbloqueja personatges i continguts exclusius de Gegants Bros.")}
        </p>

        <span className={styles.pBalance}>
          ◈ {balance === null ? "…" : balance.toLocaleString("es-ES")} NC
        </span>
      </header>

      {message && (
        <p
          role="status"
          className={`${styles.pMsg} ${
            message.kind === "error" ? styles.pMsgErr : ""
          }`}
        >
          {message.text}
        </p>
      )}

      <section className={styles.pGrid}>
        {loading ? (
          [0, 1, 2].map((i) => (
            <div key={i} className={styles.pSkelCard} />
          ))
        ) : gameProducts.length === 0 ? (
          <p className={styles.pSub}>
            {tr("Encara no hi ha productes disponibles per a aquest joc.")}
          </p>
        ) : (
          gameProducts.map((product) => {
            const owned = isOwned(product.sku);

            return (
              <article key={product.sku} className={styles.pCard}>
                <div
                  className={styles.pCardIcon}
                  style={{
                    overflow: "hidden",
                    padding: 0,
                    background:
                      "radial-gradient(circle at 50% 35%, rgba(139,92,246,.34), rgba(7,10,22,.96) 72%)",
                  }}
                >
                  <img
                    src={
                      product.imageUrl ||
                      `/images/store/products/${product.sku}.svg`
                    }
                    alt={product.name}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "/images/store/products/default-product.svg";
                    }}
                  />
                </div>

                <h3 className={styles.pCardName}>
                  {product.name}
                </h3>

                <p className={styles.pCardDesc}>
                  {product.description}
                </p>

                <div className={styles.pBuyRow}>
                  <b className={styles.pPrice}>
                    ◈ {product.priceNC} NC
                  </b>

                  <button
                    type="button"
                    className={styles.pBuy}
                    disabled={busy !== null || owned}
                    onClick={async () => {
                      await buy(product.sku);
                      await refresh();
                    }}
                  >
                    {busy === product.sku ? (
                      <Spinner />
                    ) : owned ? (
                      tr("Desbloquejat")
                    ) : (
                      t("buy")
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}

export function ShopScreen() {
  return (
    <AccountRequired what="la botiga de Gegants Bros">
      <ShopContent />
    </AccountRequired>
  );
}
