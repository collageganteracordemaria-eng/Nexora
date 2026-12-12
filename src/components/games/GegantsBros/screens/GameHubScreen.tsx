"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import styles from "../css/GegantsBros.module.css";

type Tab =
  | "profile"
  | "store"
  | "missions"
  | "leaderboard"
  | "settings"
  | "tutorial";

type Product = {
  sku: string;
  name: string;
  description: string;
  priceNC: number;
  category: string;
  game?: string;
  unlockId?: string;
  imageUrl?: string;
  icon?: string;
};

type Wallet = {
  balance: number;
  inventory: { sku: string; quantity: number }[];
};

export function GameHubScreen({
  onBack,
  onConfig,
  onTutorial,
}: {
  onBack: () => void;
  onConfig: () => void;
  onTutorial: () => void;
}) {
  const { user, token } = useAuth();

  const [tab, setTab] = useState<Tab>("profile");
  const [products, setProducts] = useState<Product[]>([]);
  const [wallet, setWallet] = useState<Wallet>({
    balance: 0,
    inventory: [],
  });

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const owned = useMemo(
    () =>
      new Set(
        wallet.inventory
          .filter((item) => item.quantity > 0)
          .map((item) => item.sku)
      ),
    [wallet.inventory]
  );

  async function refresh() {
    if (!token) return;

    const [catalog, w] = await Promise.all([
      api.get<{ products: Product[] }>("/economy/catalog", { token }),
      api.get<Wallet>("/economy/wallet", { token }),
    ]);

    setProducts(
      catalog.products.filter(
        (product) => product.game === "gegants-bros"
      )
    );

    setWallet(w);
  }

  useEffect(() => {
    if (!token) return;

    let live = true;
    setLoading(true);

    Promise.all([
      api.get<{ products: Product[] }>("/economy/catalog", { token }),
      api.get<Wallet>("/economy/wallet", { token }),
    ])
      .then(([catalog, w]) => {
        if (!live) return;

        setProducts(
          catalog.products.filter(
            (product) => product.game === "gegants-bros"
          )
        );

        setWallet(w);
      })
      .catch(() => {
        setMessage("No s'ha pogut carregar la botiga.");
      })
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => {
      live = false;
    };
  }, [token]);

  async function buy(sku: string) {
    if (!token) return;

    setBusy(sku);
    setMessage("");

    try {
      await api.post(
        "/economy/shop/buy",
        { sku },
        { token }
      );

      await refresh();

      setMessage(
        "Compra completada. Ja és a la teva col·lecció."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No s'ha pogut completar la compra."
      );
    } finally {
      setBusy("");
    }
  }

  const tabs: {
    id: Tab;
    label: string;
    icon: string;
  }[] = [
    { id: "profile", label: "Perfil", icon: "👤" },
    { id: "store", label: "Botiga", icon: "🛍️" },
    { id: "missions", label: "Missions", icon: "📜" },
    { id: "leaderboard", label: "Classificació", icon: "🏆" },
    { id: "settings", label: "Opcions", icon: "⚙️" },
    { id: "tutorial", label: "Tutorial", icon: "📖" },
  ];

  return (
    <div className={`${styles.screen} ${styles.panel}`}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>
          ← TORNAR
        </button>

        <div className={styles.selectTitle}>
          MENÚ · GEGANTS BROS
        </div>

        {token && (
          <span className={styles.characterBalance}>
            ◈ {wallet.balance.toLocaleString("es-ES")} NC
          </span>
        )}
      </div>

      <div className={styles.hubLayout}>
        <nav className={styles.hubNav} aria-label="Menú del joc">
          {tabs.map((item) => (
            <button
              key={item.id}
              className={`${styles.hubTab} ${
                tab === item.id ? styles.hubTabActive : ""
              }`}
              onClick={() => setTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <main className={styles.hubMain}>
          {tab === "profile" && (
            <section>
              <h2>EL TEU PERFIL</h2>

              {user ? (
                <>
                  <p className={styles.hubLead}>
                    Benvingut/da, <strong>{user.name}</strong>.
                  </p>

                  <p>
                    El teu progrés, les compres i els personatges
                    desbloquejats queden vinculats al teu compte NEXORA.
                  </p>

                  <a className={styles.btnSecondary} href="/profile">
                    OBRIR PERFIL NEXORA ↗
                  </a>
                </>
              ) : (
                <div className={styles.accountNotice}>
                  Aquesta secció necessita un compte NEXORA.
                  {" "}
                  <a href="/login?next=/games/gegants-bros">
                    Inicia sessió
                  </a>
                  {" "}o{" "}
                  <a href="/register?next=/games/gegants-bros">
                    crea un compte
                  </a>.
                </div>
              )}
            </section>
          )}

          {tab === "store" && (
            <section>
              <h2>BOTIGA NEXORA</h2>

              <p className={styles.hubLead}>
                Personatges i objectes de Gegants Bros.
                Les compres es guarden al teu inventari NEXORA.
              </p>

              {!token ? (
                <div className={styles.accountNotice}>
                  Necessites un compte per comprar.
                  {" "}
                  <a href="/login?next=/games/gegants-bros">
                    Inicia sessió
                  </a>.
                </div>
              ) : (
                <>
                  <div className={styles.storeBalance}>
                    Saldo: ◈ {wallet.balance.toLocaleString("es-ES")} NC
                  </div>

                  {message && (
                    <p role="status" className={styles.accountNotice}>
                      {message}
                    </p>
                  )}

                  {loading ? (
                    <p>Carregant catàleg...</p>
                  ) : (
                    <div className={styles.hubProducts}>
                      {products.map((product) => {
                        const isOwned = owned.has(product.sku);

                        return (
                          <article
                            className={styles.hubProduct}
                            key={product.sku}
                          >
                            <div className={styles.hubProductArt}>
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt=""
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <span>{product.icon || "🎁"}</span>
                              )}
                            </div>

                            <div>
                              <h3>{product.name}</h3>
                              <p>{product.description}</p>
                              <small>
                                {product.category === "game-character"
                                  ? "PERSONATGE JUGABLE"
                                  : "OBJECTE DE JOC"}
                              </small>
                            </div>

                            <div className={styles.hubProductAction}>
                              {isOwned ? (
                                <span>✓ DESBLOQUEJAT</span>
                              ) : (
                                <>
                                  <b>◈ {product.priceNC} NC</b>

                                  <button
                                    className={styles.btnSecondary}
                                    disabled={!!busy}
                                    onClick={() => void buy(product.sku)}
                                  >
                                    {busy === product.sku
                                      ? "..."
                                      : "COMPRAR"}
                                  </button>
                                </>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {tab === "missions" && (
            <section>
              <h2>MISSIONS</h2>

              {token ? (
                <>
                  <p>
                    Consulta i completa les missions de NEXORA
                    per aconseguir recompenses.
                  </p>

                  <a className={styles.btnSecondary} href="/missions">
                    VEURE MISSIONS ↗
                  </a>
                </>
              ) : (
                <div className={styles.accountNotice}>
                  Necessites un compte NEXORA per accedir a les missions.
                  {" "}
                  <a href="/login?next=/games/gegants-bros">
                    Inicia sessió
                  </a>.
                </div>
              )}
            </section>
          )}

          {tab === "leaderboard" && (
            <section>
              <h2>CLASSIFICACIÓ</h2>
              <p>
                Compara els teus rècords amb la comunitat NEXORA.
              </p>
              <a className={styles.btnSecondary} href="/leaderboard">
                VEURE CLASSIFICACIÓ ↗
              </a>
            </section>
          )}

          {tab === "settings" && (
            <section>
              <h2>OPCIONS</h2>
              <p>Configura controls, àudio i preferències del joc.</p>
              <button
                className={styles.btnPrimary}
                onClick={onConfig}
              >
                OBRIR CONFIGURACIÓ
              </button>
            </section>
          )}

          {tab === "tutorial" && (
            <section>
              <h2>TUTORIAL</h2>
              <p>
                Aprèn els moviments, els objectes i les habilitats especials.
              </p>
              <button
                className={styles.btnPrimary}
                onClick={onTutorial}
              >
                OBRIR TUTORIAL
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}