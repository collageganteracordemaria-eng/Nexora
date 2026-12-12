
"use client";

import { ownsBrosAliga } from "../data/characters";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { CHARACTERS, type CharacterId } from "../data/characters";
import styles from "../css/GegantsBros.module.css";

type Props = {
  levelId: string;
  onBack: () => void;
  onSelected: (id: CharacterId) => void;
};

const CHARACTER_IMAGES: Record<CharacterId, string> = {
  robafaves: "/games/gegants-bros/rovafabes.png",
  geganta: "/games/gegants-bros/geganta.png",
  manelo: "/games/gegants-bros/manelo.png",
  toneta: "/games/gegants-bros/toneta.png",
  aliga: "/games/gegants-bros/aliga.png",
};

export function CharactersScreen({
  levelId,
  onBack,
  onSelected,
}: Props) {
  const { token, user } = useAuth();

  const [serverOwned, setOwned] = useState<string[]>(["robafaves"]);
  const [aligaOwned, setAligaOwned] = useState(false);
  const owned = aligaOwned ? [...serverOwned, "aliga"] : serverOwned;
  const [selected, setSelected] = useState<CharacterId>("robafaves");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [imageErrors, setImageErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!token) {
      setSelected("robafaves");
      return;
    }

    api.get<{
      owned: string[];
      selectedByLevel: Record<string, CharacterId>;
    }>("/games/gegants-bros/loadout", { token })
      .then(data => {
        setOwned(Array.from(new Set(["robafaves", ...data.owned])));

        const active = data.selectedByLevel[levelId] || "robafaves";
        setSelected(active);

        try {
          const saved = JSON.parse(
            localStorage.getItem("gb_character_loadout") || "{}"
          );

          localStorage.setItem(
            "gb_character_loadout",
            JSON.stringify({ ...saved, [levelId]: active })
          );
        } catch {
          // No bloquejar la pantalla si falla localStorage.
        }
      })
      .catch(() => {
        setMessage("No s'ha pogut carregar la col·lecció.");
      });
  }, [token, levelId]);

  useEffect(() => {
    if (!token) { setAligaOwned(false); return; }
    Promise.all([
      api.get<{ products: { sku: string; unlockId?: string; name?: string; game?: string }[] }>("/economy/catalog", { token }),
      api.get<{ inventory: { sku: string; quantity: number }[] }>("/economy/wallet", { token }),
    ])
      .then(([catalog, wallet]) => setAligaOwned(ownsBrosAliga(catalog.products, wallet.inventory)))
      .catch(() => undefined);
  }, [token]);

  async function choose(id: CharacterId) {
    if (!owned.includes(id)) return;

    setBusy(id);
    setMessage("");

    try {
      if (token) {
        await api.put(
          "/games/gegants-bros/loadout",
          { levelId, characterId: id },
          { token }
        ).catch((err) => { if (id !== "aliga") throw err; }); // si la API aún no conoce el Àliga, se guarda en local
      }

      const saved = JSON.parse(
        localStorage.getItem("gb_character_loadout") || "{}"
      );

      localStorage.setItem(
        "gb_character_loadout",
        JSON.stringify({ ...saved, [levelId]: id })
      );

      setSelected(id);
      onSelected(id);

      setMessage(
        `${CHARACTERS.find(c => c.id === id)?.name} seleccionat per a aquest mapa.`
      );
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "No s'ha pogut seleccionar."
      );
    } finally {
      setBusy("");
    }
  }

  return (
    <section
      className={styles.screen}
      style={{
        overflowY: "auto",
        padding: "clamp(16px,4vw,36px)",
        background: "linear-gradient(145deg,#11152d,#251b3b)",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <p style={{ color: "#d5b66b", letterSpacing: 3, fontSize: 12 }}>
            GEGANTS BROS
          </p>
          <h2 style={{ fontSize: "clamp(24px,4vw,38px)", fontWeight: 900 }}>
            PERSONATGES · MAPA {levelId}
          </h2>
        </div>

        <button className={styles.btnPrimary} onClick={onBack}>
          TORNAR
        </button>
      </header>

      <p style={{ color: "#c8c9d8", marginBottom: 20 }}>
        Tria quin gegant vols utilitzar en aquest mapa. Els personatges
        comprats queden vinculats al teu compte Nexora.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))",
          gap: 14,
        }}
      >
        {CHARACTERS.map(c => {
          const has = owned.includes(c.id);
          const imageFailed = imageErrors.includes(c.id);

          return (
            <article
              key={c.id}
              style={{
                border: `1px solid ${
                  selected === c.id ? "#e9c66c" : "#ffffff24"
                }`,
                borderRadius: 16,
                padding: 16,
                background:
                  selected === c.id ? "#e9c66c14" : "#ffffff08",
              }}
            >
              <div
                style={{
                  height: 150,
                  display: "grid",
                  placeItems: "center",
                  background:
                    "radial-gradient(ellipse,#ffffff18,transparent 70%)",
                  borderRadius: 12,
                  marginBottom: 12,
                  overflow: "hidden",
                }}
              >
                {!imageFailed ? (
                  <img
                    src={CHARACTER_IMAGES[c.id]}
                    alt={c.name}
                    loading="eager"
                    onError={() => {
                      setImageErrors(previous =>
                        previous.includes(c.id)
                          ? previous
                          : [...previous, c.id]
                      );
                    }}
                    style={{
                      height: "100%",
                      maxWidth: "100%",
                      objectFit: "contain",
                      imageRendering: "pixelated",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      color: "#d5b66b",
                    }}
                  >
                    <span style={{ fontSize: 32 }}>✦</span>
                    <strong>{c.name}</strong>
                    <small style={{ color: "#b9b8cb" }}>
                      Imatge no disponible
                    </small>
                  </div>
                )}
              </div>

              <h3 style={{ fontSize: 21, fontWeight: 800 }}>
                {c.name}
              </h3>

              <p
                style={{
                  fontSize: 12,
                  color: "#d0c8b7",
                  marginTop: 7,
                  minHeight: 65,
                }}
              >
                {c.history}
              </p>

              <p style={{ fontSize: 13, marginTop: 10 }}>
                <b>Habilitat:</b> {c.ability}
              </p>

              <p
                style={{
                  fontSize: 12,
                  color: "#b9b8cb",
                  marginTop: 4,
                  minHeight: 38,
                }}
              >
                {c.abilityDescription}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 14,
                  alignItems: "center",
                }}
              >
                {has ? (
                  <button
                    className={styles.btnPrimary}
                    disabled={!!busy}
                    onClick={() => choose(c.id)}
                  >
                    {selected === c.id
                      ? "SELECCIONAT"
                      : busy === c.id
                        ? "DESANT..."
                        : "SELECCIONAR"}
                  </button>
                ) : (
                  <Link
                    className={styles.btnPrimary}
                    href={
                      user
                        ? "/shop?game=gegants-bros"
                        : "/login?next=/games/gegants-bros"
                    }
                  >
                    {c.priceNC} NC · ANAR A LA BOTIGA
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {message && (
        <p role="status" style={{ marginTop: 16, color: "#f3d98c" }}>
          {message}
        </p>
      )}

      {!user && (
        <p style={{ marginTop: 14, color: "#b9b8cb", fontSize: 13 }}>
          Mode convidat: pots jugar amb Robafaves. Inicia sessió per comprar
          i sincronitzar personatges.
        </p>
      )}
    </section>
  );
}
