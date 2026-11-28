"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { AvatarCanvas } from "./AvatarCanvas";
import { FIGURES, SLOT_LABEL } from "./parts";

interface Item { sku: string; name: string; slot?: string; icon?: string; free?: boolean; priceNC?: number }
interface AvatarData { equipped: Record<string, string>; owned: Item[] }

const TABS = ["head", "body", "face", "eyes", "hair", "accessory"] as const;
const OPTIONAL = new Set(["face", "eyes", "hair", "accessory"]);

export function CharacterEditor() {
  const { token, user } = useAuth();
  const [data, setData] = useState<AvatarData>({ equipped: {}, owned: [] });
  const [locked, setLocked] = useState<Item[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("head");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!token) return;
    api.get<AvatarData>("/economy/avatar", { token }).then(setData).catch(() => setNotice("No s'ha pogut carregar el personatge."));
    api.get<{ products: Item[] & { category?: string }[] }>("/economy/catalog", { token })
      .then((c) => setLocked((c.products as any[]).filter((p) => p.category === "avatar")))
      .catch(() => undefined);
  }, [token]);

  const icons = useMemo(() => Object.fromEntries([...data.owned, ...locked].map((i) => [i.sku, i.icon || "✦"])), [data.owned, locked]);
  const eff = { head: "fig-head-gegant", body: "fig-body-gegant", ...data.equipped };

  const equip = useCallback(async (slot: string, sku: string | null) => {
    if (!token) return;
    const before = data.equipped;
    setData((d) => {
      const equipped = { ...d.equipped };
      if (sku) equipped[slot] = sku; else delete equipped[slot];
      return { ...d, equipped };
    });
    setBusy(true);
    try {
      const res = sku
        ? await api.post<{ equipped: Record<string, string> }>("/economy/avatar/equip", { slot, sku }, { token })
        : await api.post<{ equipped: Record<string, string> }>("/economy/avatar/unequip", { slot }, { token });
      setData((d) => ({ ...d, equipped: res.equipped }));
      setNotice("");
    } catch (e) {
      setData((d) => ({ ...d, equipped: before }));
      setNotice(e instanceof ApiError ? e.message : "No s'ha pogut canviar la peça.");
    } finally { setBusy(false); }
  }, [token, data.equipped]);

  /** Guarda el personaje completo en una sola petición (o todo o nada). */
  const saveAll = async (next: Record<string, string>) => {
    if (!token) return;
    const before = data.equipped;
    setData((d) => ({ ...d, equipped: next }));
    setBusy(true);
    try {
      const res = await api.put<{ equipped: Record<string, string> }>("/economy/avatar", { equipped: next }, { token });
      setData((d) => ({ ...d, equipped: res.equipped }));
      setNotice("");
    } catch (e) {
      setData((d) => ({ ...d, equipped: before }));
      setNotice(e instanceof ApiError ? e.message : "No s'ha pogut desar el personatge.");
    } finally { setBusy(false); }
  };
  const setFigure = (id: string) => saveAll({ ...data.equipped, head: `fig-head-${id}`, body: `fig-body-${id}` });
  const mix = () => {
    const pick = () => FIGURES[Math.floor(Math.random() * FIGURES.length)].id;
    const a = pick(); let b = pick(); while (b === a) b = pick();
    return saveAll({ ...data.equipped, head: `fig-head-${a}`, body: `fig-body-${b}` });
  };

  const ownedHere = data.owned.filter((i) => i.slot === tab);
  const lockedHere = locked.filter((i: any) => i.slot === tab && !data.owned.some((o) => o.sku === i.sku));

  return (
    <div className="panel p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Editor de personatge</p>
          <h2 className="display mt-1 text-4xl">Munta el teu gegant</h2>
          <p className="mt-1 max-w-xl text-sm text-dim">Combina el cap d&apos;una figura amb el cos d&apos;una altra: un cap de drac sobre un cos de geganta, una àliga amb robes de gegant… Es desa sol.</p>
        </div>
        <button type="button" onClick={mix} disabled={busy} className="btn btn-sm">🎲 Barreja a l&apos;atzar</button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="rounded-lg border border-line bg-void/60 p-4">
          <AvatarCanvas equipped={data.equipped} icons={icons} className="mx-auto h-[420px] w-auto max-w-full" />
          <p className="display mt-2 text-center text-2xl">{user?.name}</p>
        </div>

        <div>
          <p className="label mb-2">Figura ràpida (cap + cos)</p>
          <div className="flex flex-wrap gap-2">
            {FIGURES.map((f) => (
              <button key={f.id} type="button" disabled={busy} onClick={() => setFigure(f.id)}
                className={`btn btn-sm ${eff.head === `fig-head-${f.id}` && eff.body === `fig-body-${f.id}` ? "btn-primary" : ""}`}>{f.name}</button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3">
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`tag cursor-pointer !px-3.5 !py-1.5 ${tab === t ? "tag-cyan" : "hover:border-neon-cyan/50"}`}>{SLOT_LABEL[t]}</button>
            ))}
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {OPTIONAL.has(tab) && (
              <li>
                <button type="button" disabled={busy} onClick={() => equip(tab, null)} className={`flex h-full w-full flex-col items-center justify-center rounded-lg border p-3 text-sm font-bold ${!data.equipped[tab] ? "border-neon-cyan bg-neon-cyan/10" : "border-line hover:border-neon-cyan/50"}`}>
                  <span className="text-3xl text-dim">∅</span>Cap
                </button>
              </li>
            )}
            {ownedHere.map((item) => (
              <li key={item.sku}>
                <button type="button" disabled={busy} onClick={() => equip(tab, item.sku)} className={`w-full rounded-lg border p-2 text-center transition ${eff[tab as keyof typeof eff] === item.sku ? "border-neon-cyan bg-neon-cyan/10" : "border-line hover:border-neon-cyan/50"}`}>
                  <AvatarCanvas equipped={{ ...data.equipped, [tab]: item.sku }} icons={icons} className="mx-auto h-28 w-auto" />
                  <span className="mt-1 block truncate text-xs font-bold">{item.name}</span>
                </button>
              </li>
            ))}
            {lockedHere.map((item) => (
              <li key={item.sku}>
                <Link href="/shop" className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-line p-3 text-center text-xs text-dim hover:border-neon-amber/60">
                  <span className="text-4xl opacity-60">{item.icon}</span>
                  <span className="mt-1 font-bold text-fg">{item.name}</span>
                  <span className="text-neon-amber">🔒 {item.priceNC} NC · Botiga</span>
                </Link>
              </li>
            ))}
          </ul>
          {notice && <p role="alert" className="mt-4 rounded-lg border border-neon-pink/50 bg-neon-pink/10 px-3 py-2 text-sm font-semibold text-neon-pink">{notice}</p>}
        </div>
      </div>
    </div>
  );
}
