
"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { getLevel } from "../data/levels";
import styles from "../css/GegantsBros.module.css";

type CharacterId = "robafaves" | "geganta" | "manelo" | "toneta" | "aliga";

// URL pública de los recursos del juego en producción.
// Rutas relativas: funcionan en local y en cualquier dominio de producción.
const ASSET_BASE = "";

type Product = {
  sku: string;
  name: string;
  description: string;
  priceNC: number;
  category: string;
  game?: string;
  unlockId?: string;
  imageUrl?: string;
};

type Wallet = {
  balance: number;
  inventory: { sku: string; quantity: number }[];
};

type Character = {
  id: CharacterId;
  name: string;
  role: string;
  history: string;
  ability: string;
  sprite: string;
  image: string;
};

// Los archivos deben estar dentro de public/games/gegants-bros/
import { isBrosAliga, isBrosProduct, ownsBrosAliga } from "../data/characters";

const CHARACTERS: Character[] = [
  {
    id: "robafaves",
    name: "Robafaves",
    role: "Personatge inicial",
    history: "Cap de la Família Robafaves i figura històrica de Mataró.",
    ability: "Torbellí Gegant: crea un remolí que colpeja tots els enemics propers.",
    sprite: "p-idle",
    image: "/games/gegants-bros/rovafabes.png",
  },
  {
    id: "geganta",
    name: "La Geganta",
    role: "La reina de la família",
    history: "Parella d'en Robafaves i mare de la Toneta.",
    ability: "Mantell de Flors: activa un escut floral temporal.",
    sprite: "p-idle",
    image: "/games/gegants-bros/geganta.png",
  },
  {
    id: "manelo",
    name: "En Maneló",
    role: "El company de la Toneta",
    history: "La Toneta es va casar amb en Maneló l'any 1950.",
    ability: "Pas de Gegant: una embranzida que travessa i colpeja els enemics.",
    sprite: "characters/manelo-idle",
    image: "/games/gegants-bros/manelo.png",
  },
  {
    id: "toneta",
    name: "La Toneta",
    role: "La filla de Robafaves i la Geganta",
    history: "Documentada com a filla dels gegants en la recuperació de 1853.",
    ability: "Giravolta de Flors: un gir que danya els enemics del voltant.",
    sprite: "characters/toneta-idle",
    image: "/games/gegants-bros/toneta.png",
  },
  {
    id: "aliga",
    name: "L'Àliga",
    role: "Senyora del cel",
    history: "Figura emblemàtica de Les Santes.",
    ability: "Tempesta de l'Àliga: Invoca vent i llamps i desplega les ales uns segons.",
    sprite: "p-idle",
    image: "/games/gegants-bros/aliga.png",
  },
];
export function CharacterSelectScreen({
  levelIndex,
  onBack,
  onPlay,
}: {
  levelIndex: number;
  onBack: () => void;
  onPlay: (id: CharacterId) => void;
}) {
  const { token } = useAuth();

  const mapId = `level-${levelIndex + 1}`;
  const level = getLevel(levelIndex);

  const [products, setProducts] = useState<Product[]>([]);
  const [wallet, setWallet] = useState<Wallet>({
    balance: 0,
    inventory: [],
  });

  const [selected, setSelected] =
    useState<CharacterId>("robafaves");

  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(Boolean(token));

  const owned = useMemo(
    () =>
      new Set(
        wallet.inventory
          .filter((item) => item.quantity > 0)
          .map((item) => item.sku)
      ),
    [wallet.inventory]
  );

  const productFor = (id: CharacterId) =>
    products.find((product) =>
      id === "aliga"
        ? isBrosAliga(product)
        : product.category === "game-character" && product.unlockId === id
    );

  const aligaOwned = ownsBrosAliga(products, wallet.inventory);

  async function refresh() {
    if (!token) return;

    const [catalog, w, loadout] = await Promise.all([
      api.get<{ products: Product[] }>("/economy/catalog", { token }),
      api.get<Wallet>("/economy/wallet", { token }),
      api.get<{ characterId: CharacterId }>(
        `/economy/games/gegants-bros/loadout?map=${encodeURIComponent(mapId)}`,
        { token }
      ),
    ]);

    setProducts(
      catalog.products.filter(
        isBrosProduct
      )
    );

    setWallet(w);
    setSelected(loadout.characterId || "robafaves");
  }

  useEffect(() => {
    let active = true;

    if (!token) {
      setLoading(false);
      setSelected("robafaves");
      return;
    }

    setLoading(true);

    Promise.all([
      api.get<{ products: Product[] }>("/economy/catalog", { token }),
      api.get<Wallet>("/economy/wallet", { token }),
      api.get<{ characterId: CharacterId }>(
        `/economy/games/gegants-bros/loadout?map=${encodeURIComponent(mapId)}`,
        { token }
      ),
    ])
      .then(([catalog, w, loadout]) => {
        if (!active) return;

        setProducts(
          catalog.products.filter(
            isBrosProduct
          )
        );

        setWallet(w);
        setSelected(loadout.characterId || "robafaves");
      })
      .catch(() => {
        if (active) {
          setMessage("No s'ha pogut carregar la col·lecció.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, mapId]);

  async function buy(characterId: CharacterId) {
    if (!token || characterId === "robafaves") return;

    const product = productFor(characterId);

    if (!product) {
      setMessage("Producte no disponible.");
      return;
    }

    const sku = product.sku;

    setBusy(sku);
    setMessage("");

    try {
      await api.post(
        "/economy/shop/buy",
        { sku },
        { token }
      );

      await refresh();
      setMessage("Personatge desbloquejat!");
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

  async function choose(id: CharacterId) {
    if (id !== "robafaves") {
      const product = productFor(id);

      if (!(id === "aliga" && aligaOwned) && (!product || !owned.has(product.sku))) {
        await buy(id);
        return;
      }
    }

    setSelected(id);
    setMessage("");

    if (token) {
      try {
        await api.put(
          "/economy/games/gegants-bros/loadout",
          {
            mapId,
            characterId: id,
          },
          { token }
        );
      } catch {
        setMessage("No s'ha pogut desar la selecció.");
      }
    }
  }

  return (
    <div className={`${styles.screen} ${styles.panel}`}>
      <div className={styles.selectHeader}>
        <button className={styles.backBtn} onClick={onBack}>
          ← TORNAR
        </button>

        <div className={styles.selectTitle}>
          TRIA PERSONATGE · {level.name}
        </div>

        <span className={styles.characterBalance}>
          ◈ {token ? wallet.balance.toLocaleString("es-ES") : "—"} NC
        </span>
      </div>

      <div className={styles.scroll}>
        {!token && (
          <div className={styles.accountNotice}>
            Jugues com a convidat.
            {" "}
            <a href="/login?next=/games/gegants-bros">
              Inicia sessió
            </a>
            {" "}
            per comprar i guardar personatges.
          </div>
        )}

        {loading && (
          <p className={styles.configIntro}>
            Carregant personatges...
          </p>
        )}

        {message && (
          <p className={styles.accountNotice} role="status">
            {message}
          </p>
        )}

        <div className={styles.characterGrid}>
          {CHARACTERS.map((character) => {
            const product = productFor(character.id);

            const isOwned =
              character.id === "robafaves" ||
              (character.id === "aliga" && aligaOwned) ||
              (!!product && owned.has(product.sku));

            return (
              <article
                key={character.id}
                className={`${styles.characterCard} ${
                  selected === character.id
                    ? styles.characterSelected
                    : ""
                }`}
              >
              <div className={styles.characterArt}>
              <img
                src={character.image}
                alt={character.name}
                loading="eager"
                onLoad={(event) => {
                  console.info(
                    `[CHARACTER OK] ${character.name}`,
                    event.currentTarget.currentSrc
                  );
                }}
                onError={(event) => {
                  const img = event.currentTarget;

                  console.error(
                    `[CHARACTER ERROR] ${character.name}`,
                    img.src
                  );

                  img.style.display = "none";

                  const fallback = img.nextElementSibling as HTMLElement | null;

                  if (fallback) {
                    fallback.style.display = "flex";
                  }
                }}
              />

              <div
                className={styles.characterImageFallback}
                style={{ display: "none" }}
              >
                <span>✦</span>
                <strong>{character.name}</strong>
                <small>Imatge no disponible</small>
              </div>

              {!isOwned && (
                <span className={styles.characterLock}>
                  🔒
                </span>
              )}
            </div>
                <div className={styles.characterInfo}>
                  <span className={styles.characterRole}>
                    {character.role}
                  </span>

                  <h3>{character.name}</h3>

                  <p>{character.history}</p>

                  <strong>Habilitat especial</strong>

                  <p>{character.ability}</p>

                  {isOwned ? (
                    <button
                      className={styles.btnPrimary}
                      onClick={() => void choose(character.id)}
                    >
                      {selected === character.id
                        ? "✓ SELECCIONAT"
                        : "SELECCIONAR"}
                    </button>
                  ) : (
                    <button
                      className={styles.btnSecondary}
                      disabled={!token || !!busy || loading || !product}
                      onClick={() => void buy(character.id)}
                    >
                      {busy === product?.sku
                        ? "COMPRANT..."
                        : `DESBLOQUEJAR · ${product?.priceNC ?? 700} NC`}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className={styles.characterFooter}>
          <span>
            La selecció es desa independentment per cada mapa.
          </span>

          <button
            className={styles.btnPrimary}
            disabled={loading}
            onClick={() => onPlay(selected)}
          >
            JUGAR AMB {CHARACTERS.find(
              (character) => character.id === selected
            )?.name.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
