"use client";

import { useCallback, useEffect, useRef } from "react";
import "@/styles/cosmetics.css";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { applyToDocument, clearDocument, cosmeticUserId, getEquipped } from "@/lib/cosmetics";
import { FxLayer } from "@/components/cosmetics/FxLayer";

interface WalletInventory { inventory?: Array<{ sku: string; quantity: number }> }

/**
 * Aplica a tota la web els cosmètics que l'usuari té i ha activat.
 * Només s'apliquen els que l'inventari del servidor diu que són seus.
 * Es torna a executar quan l'usuari entra/surt i quan la botiga emet l'esdeveniment "nexora:cosmetics".
 */
export function CosmeticBootstrap() {
  const { user, token } = useAuth();
  const owned = useRef<{ userId: string; skus: Set<string>; at: number } | null>(null);
  const userId = cosmeticUserId(user);

  const apply = useCallback(async (force = false) => {
    if (!userId || !token) { clearDocument(); owned.current = null; return; }
    const cache = owned.current;
    if (force || !cache || cache.userId !== userId || Date.now() - cache.at > 30_000) {
      try {
        const w = await api.get<WalletInventory>("/economy/wallet", { token });
        owned.current = { userId, skus: new Set((w.inventory ?? []).filter((i) => i.quantity > 0).map((i) => i.sku)), at: Date.now() };
      } catch {
        if (!owned.current) return; // sense xarxa i sense dades: no toquem res
      }
    }
    applyToDocument(getEquipped(userId), owned.current?.skus ?? null);
  }, [userId, token]);

  useEffect(() => {
    void apply();
    const onChange = (e: Event) => void apply(Boolean((e as CustomEvent).detail?.refresh));
    window.addEventListener("nexora:cosmetics", onChange);
    return () => window.removeEventListener("nexora:cosmetics", onChange);
  }, [apply]);

  return <FxLayer />;
}