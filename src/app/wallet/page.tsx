"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useWallet, type Pack } from "@/hooks/useEconomy";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { api, ApiError } from "@/lib/api";
import { LoginPrompt } from "@/components/shared/LoginPrompt";
import { ProductGlyph } from "@/components/shared/ProductGlyph";
import { PageLoader, Skeleton, Spinner } from "@/components/ui/Loaders";

const price = (cents: number) => (cents / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default function WalletPage() {
  const { user, token, isLoading } = useAuth();
  const { t } = useLanguage();
  const { data, loading, error } = useWallet(token);
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const at = useAutoTranslate([
    ...(packs ?? []).map((p) => p.name),
    ...(data?.transactions ?? []).map((x) => x.reason),
    ...(data?.inventory ?? []).map((x) => x.name),
  ]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [paymentChecked, setPaymentChecked] = useState(false);

  // Stripe puede redirigir antes de que llegue el webhook: verificamos la sesión
  // directamente contra Stripe desde el backend y refrescamos el saldo real.
  useEffect(() => {
    if (!token || typeof window === "undefined" || paymentChecked) return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("payment") !== "success" || !sessionId) return;
    setPaymentChecked(true);
    api.post("/economy/checkout/confirm", { sessionId }, { token })
      .then(() => { window.location.replace("/wallet?payment=verified"); })
      .catch((e) => setMessage(e instanceof Error ? e.message : "No se ha podido verificar el pago."));
  }, [token, paymentChecked]);

  useEffect(() => {
    if (!token) return;
    api.get<{ packages: Pack[] }>("/economy/catalog", { token }).then((c) => setPacks(c.packages)).catch(() => setPacks([]));
  }, [token]);

  async function checkout(id: string) {
    setBusy(id);
    setMessage("");
    try {
      const result = await api.post<{ url: string }>("/economy/checkout", { packageId: id }, { token });
      window.location.assign(result.url);
    } catch (e) {
      setMessage(e instanceof ApiError || e instanceof Error ? e.message : "No s'ha pogut iniciar el pagament");
      setBusy(null);
    }
  }

  if (isLoading) return <PageLoader label="Carregant el moneder…" />;
  if (!user) return <LoginPrompt title="Moneder" next="/wallet" text={t("login")} />;

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
      <p className="kicker">Economia NEXORA</p>
      <h1 className="display mt-3 text-[clamp(3.4rem,10vw,7.5rem)]"><span className="text-grad">{t("wallet")}</span></h1>

      <section className="panel relative mt-8 flex flex-wrap items-center justify-between gap-6 overflow-hidden border-neon-amber/40 p-8">
        <div aria-hidden className="absolute -right-10 -top-16 h-72 w-72 rounded-full bg-neon-amber/20 blur-3xl" />
        <div className="relative">
          <p className="label text-dim">{t("balance")}</p>
          {loading ? <Skeleton className="mt-3 h-20 w-64" /> : (
            <p className="tech mt-1 text-[clamp(3rem,9vw,6rem)] leading-none text-neon-amber drop-shadow-[0_0_24px_rgb(var(--amber)/0.5)]">
              {(data?.balance ?? 0).toLocaleString("es-ES")} <span className="text-3xl text-dim">NC</span>
            </p>
          )}
        </div>
        <svg viewBox="0 0 120 120" className="relative h-28 w-28 drop-shadow-[0_0_24px_rgba(255,176,32,0.7)]" aria-hidden>
          <circle cx="60" cy="60" r="54" fill="#ffb020" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="#fff3c4" strokeWidth="3" opacity="0.7" />
          <path d="M44 82V38h10l16 26V38h10v44H70L54 56v26z" fill="#2a1800" />
        </svg>
      </section>

      {typeof window !== "undefined" && new URLSearchParams(window.location.search).get("payment") === "verified" && <p role="status" className="mt-5 rounded-xl border border-neon-lime/50 bg-neon-lime/10 px-4 py-3 font-semibold text-neon-lime">Pago verificado. Tus Nexora Coins ya están en tu cartera.</p>}

      {(message || error) && (
        <p role="alert" className="mt-5 rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 font-semibold text-neon-pink">{message || error}</p>
      )}

      <h2 className="display mt-14 text-5xl">{t("pay")}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {packs === null
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-56" />)
          : packs.map((pack) => (
              <article key={pack.id} className="panel flex flex-col p-6 transition duration-300 hover:-translate-y-1.5 hover:border-neon-amber/60 hover:shadow-[0_0_40px_rgb(var(--amber)/0.22)]">
                <p className="label text-dim">{at(pack.name)}</p>
                <p className="tech mt-2 text-5xl leading-none text-neon-amber">{pack.coins.toLocaleString("es-ES")}</p>
                <p className="label text-neon-cyan">Nexora Coins</p>
                <p className="display mt-4 text-3xl">{price(pack.priceCents)}</p>
                <button disabled={busy !== null} onClick={() => checkout(pack.id)} className="btn btn-primary btn-sm mt-5">
                  {busy === pack.id ? (<><Spinner /> Obrint…</>) : "Continuar al pagament"}
                </button>
              </article>
            ))}
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-6 text-dim">
        Els pagaments es processen amb Stripe Checkout. Les comissions del processador s&apos;apliquen segons el teu contracte i país. Els preus mostrats són configurables abans de publicar.
      </p>

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="display text-4xl">{t("history")}</h2>
          <div className="mt-4 space-y-2.5">
            {loading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />) : data?.transactions.length ? data.transactions.map((x) => (
              <div key={x._id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-panel/70 p-3.5">
                <span className="font-semibold">{at(x.reason)}</span>
                <b className={`tech text-lg ${x.type === "credit" ? "text-neon-lime" : "text-neon-pink"}`}>{x.type === "credit" ? "+" : "−"}{x.amount}</b>
              </div>
            )) : <p className="text-dim">Encara no hi ha moviments.</p>}
          </div>
        </section>
        <section>
          <h2 className="display text-4xl">{t("inventory")}</h2>
          <div className="mt-4 space-y-2.5">
            {loading ? [0, 1].map((i) => <Skeleton key={i} className="h-14" />) : data?.inventory.length ? data.inventory.map((x) => (
              <div key={x._id} className="flex items-center gap-4 rounded-xl border border-line bg-panel/70 p-2.5">
                <ProductGlyph sku={x.sku ?? ""} className="h-11 w-11 shrink-0" />
                <span className="font-bold">{at(x.name)}</span>
                <span className="tag tag-violet ml-auto">×{x.quantity}</span>
              </div>
            )) : <p className="text-dim">{t("empty")}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}