
"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { getLevel } from "../data/levels";
import styles from "../css/GegantsBros.module.css";

type CharacterId = "robafaves" | "geganta" | "manelo" | "toneta";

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
  image?: string;
};

const CHARACTERS: Character[] = [
  {
    id: "robafaves",
    name: "Robafaves",
    role: "Personatge inicial",
    history: "Cap de la Família Robafaves i figura històrica de Mataró.",
    ability: "Torbellí Gegant: crea un remolí que colpeja tots els enemics propers.",
    sprite: "p-idle",
    image: `${ASSET_BASE}/games/gegants-bros/rovafabes.png`,
  },
  {
    id: "geganta",
    name: "La Geganta",
    role: "La reina de la família",
    history: "Parella d'en Robafaves i mare de la Toneta. La figura conserva la corona, el vel i el ram de flors.",
    ability: "Mantell de Flors: activa un escut floral temporal.",
    sprite: "p-idle",
    image: `${ASSET_BASE}/games/gegants-bros/geganta.png`,
  },
  {
    id: "manelo",
    name: "En Maneló",
    role: "El company de la Toneta",
    history: "La Toneta es va casar amb en Maneló l'any 1950. La figura està vinculada a Terrassa.",
    ability: "Pas de Gegant: una embranzida que travessa i colpeja els enemics.",
    sprite: "characters/manelo-idle",
    image: `${ASSET_BASE}/games/gegants-bros/manelo.png`,
  },
  {
    id: "toneta",
    name: "La Toneta",
    role: "La filla de Robafaves i la Geganta",
    history: "Documentada com a filla dels gegants en la recuperació de 1853.",
    ability: "Giravolta de Flors: un gir que danya els enemics del voltant.",
    sprite: "characters/toneta-idle",
    image: `${ASSET_BASE}/games/gegants-bros/toneta.png`,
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
    products.find(
      (product) =>
        product.category === "game-character" &&
        product.unlockId === id
    );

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
        (product) => product.game === "gegants-bros"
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
            (product) => product.game === "gegants-bros"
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

      if (!product || !owned.has(product.sku)) {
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
                    src={
                      product?.imageUrl ||
                      character.image ||
                      `${ASSET_BASE}/chars/${character.sprite}.webp`
                    }
                    alt={character.name}
                    data-fallback-index={product?.imageUrl ? -1 : 0}
                    onError={(event) => {
                      const img = event.currentTarget;
                      const characterImage =
                        character.image ||
                        `${ASSET_BASE}/chars/${character.sprite}.webp`;
                      const fallbackImages = Array.from(
                        new Set([
                          characterImage,
                          `${ASSET_BASE}/chars/${character.sprite}.webp`,
                          `${ASSET_BASE}/chars/p-idle.webp`,
                        ])
                      );
                      const nextIndex =
                        Number(img.dataset.fallbackIndex ?? -1) + 1;

                      if (nextIndex < fallbackImages.length) {
                        img.dataset.fallbackIndex = String(nextIndex);
                        img.src = fallbackImages[nextIndex];
                      } else {
                        // Evita un bucle infinito si tampoco existe el fallback.
                        img.onerror = null;
                      }
                    }}
                  />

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
