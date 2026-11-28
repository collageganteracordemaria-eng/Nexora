"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

export type Product = { sku: string; name: string; description: string; priceNC: number; icon: string; category: string; game?: string; slot?: string; unlockId?: string; imageUrl?: string; };
export type Pack = { id: string; name: string; coins: number; priceCents: number; currency: string };
export type InventoryItem = { _id: string; name: string; sku: string; quantity: number };
export type Transaction = { _id: string; type: string; amount: number; reason: string; createdAt: string };
export type WalletData = { balance: number; transactions: Transaction[]; inventory: InventoryItem[] };

const errorText = (e: unknown, fallback: string) => (e instanceof ApiError || e instanceof Error ? e.message : fallback);

/** Avisa a la barra de navegación de que el saldo cambió. */
export const notifyWalletChanged = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("nexora:wallet"));
};

export function useWallet(token: string | null) {
  const [data, setData] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      setData(await api.get<WalletData>("/economy/wallet", { token }));
      setError("");
    } catch (e) {
      setError(errorText(e, "No s'ha pogut carregar el moneder."));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    void refresh();
  }, [token, refresh]);

  return { data, loading, error, refresh };
}

export function useStore(token: string | null, messages: { ok: string; insufficient: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [catalog, wallet] = await Promise.all([
        api.get<{ products: Product[]; packages: Pack[] }>("/economy/catalog", { token }),
        token ? api.get<{ balance: number; inventory: InventoryItem[] }>("/economy/wallet", { token }) : Promise.resolve(null),
      ]);
      setProducts(catalog.products);
      setPacks(catalog.packages);
      setBalance(wallet ? wallet.balance : null);
      setInventory(wallet?.inventory ?? []);
    } catch (e) {
      setMessage({ kind: "error", text: errorText(e, "No s'ha pogut carregar la botiga.") });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function buy(sku: string) {
    if (!token) return;
    setBusy(sku);
    setMessage(null);
    try {
      await api.post("/economy/shop/buy", { sku }, { token });
      setMessage({ kind: "ok", text: messages.ok });
      notifyWalletChanged();
      await refresh();
    } catch (e) {
      setMessage({ kind: "error", text: errorText(e, messages.insufficient) });
    } finally {
      setBusy(null);
    }
  }

  return { products, packs, balance, inventory, loading, busy, message, buy, refresh };
}
