"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useStore, type Product } from "@/hooks/useEconomy";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { Skeleton, Spinner } from "@/components/ui/Loaders";
import { SANTES_SONGS } from "@/components/games/SantesTiles/data/songs";
import { api } from "@/lib/api";
import { COSMETICS, SLOT_BY_CATEGORY, cosmeticUserId, getEquipped, isCosmetic, previewCosmetic, setEquipped, type Equipped } from "@/lib/cosmetics";
import { CosmeticPreview } from "@/components/cosmetics/CosmeticPreview";

type Sort = "featured" | "price-asc" | "price-desc" | "name";
type Ownership = "all" | "owned" | "unowned";

/* Els textos de cada grup són a les traduccions: shop.group.<id>.title / .short / .subtitle */
const GROUPS = [
  { id: "profile-avatar" },
  { id: "game-character" },
  { id: "song" },
  { id: "game-theme" },
  { id: "profile" },
  { id: "effect" },
  { id: "theme" },
];

const SORTS: Sort[] = ["featured", "price-asc", "price-desc", "name"];

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const fallbackImg = (event: React.SyntheticEvent<HTMLImageElement>) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/store/products/default-product.svg"; };

export function StoreView() {
  const { token, user } = useAuth();
  const { t, locale } = useLanguage();
  const { products, balance, loading, busy, message, buy, inventory } = useStore(token, { ok: t("purchaseOk"), insufficient: t("insufficient") });
  const at = useAutoTranslate(products.flatMap((p) => [p.name, p.description]));
  const [equipping, setEquipping] = useState<string | null>(null);
  const [photoSku, setPhotoSku] = useState<string | null>(null);
  const [equipped, setEquippedState] = useState<Equipped>({});
  const userId = cosmeticUserId(user);
  const [equipMessage, setEquipMessage] = useState("");

  // filtros
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [ownership, setOwnership] = useState<Ownership>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // foto de perfil activa (servidor) y cosmètics activats (guardats per usuari al navegador)
  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("game") === "gegants-bros") setCategory("game-character");
  }, []);
  useEffect(() => {
    if (token) api.get<{ profileAvatarSku?: string }>("/users/me", { token }).then((me) => { if (me.profileAvatarSku) setPhotoSku(me.profileAvatarSku); }).catch(() => undefined);
  }, [token]);
  useEffect(() => {
    const read = () => setEquippedState(getEquipped(userId));
    read();
    window.addEventListener("nexora:cosmetics", read);
    return () => window.removeEventListener("nexora:cosmetics", read);
  }, [userId]);

  // atajo: "/" enfoca el buscador
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "/" && !typing) { event.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Activa o treu un cosmètic. Els temes, efectes i marcs canvien la web de seguida. */
  function applyCosmetic(sku: string, cat: string) {
    const slot = SLOT_BY_CATEGORY[cat];
    if (!slot || !userId) return;
    if (equipped[slot] === sku) { setEquipped(userId, slot, null); setEquipMessage(t("shop.msg.removed")); }
    else { setEquipped(userId, slot, sku); setEquipMessage(t("shop.msg.applied")); }
  }

  /** "Provar": enseña el cosmètic uns segons sense haver-lo comprat. */
  function tryCosmetic(sku: string) {
    previewCosmetic(sku, 8000, () => setEquipMessage(""));
    setEquipMessage(t("shop.msg.trying", { s: 8 }));
  }

  async function equipProfilePhoto(sku: string) {
    if (!token) return;
    setEquipping(sku); setEquipMessage("");
    try {
      await api.post("/economy/profile-avatar/equip", { sku }, { token });
      setPhotoSku(sku);
      window.dispatchEvent(new Event("nexora:profile"));
      setEquipMessage(t("shop.msg.photoApplied"));
    } catch (error) {
      setEquipMessage(error instanceof Error ? error.message : t("shop.msg.photoError"));
    } finally { setEquipping(null); }
  }

  const isOwned = (sku: string) => inventory.some((i) => i.sku === sku && i.quantity > 0);

  const priceBounds = useMemo(() => {
    if (!products.length) return { min: 0, max: 0 };
    const prices = products.map((p) => p.priceNC);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [products]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) map[p.category] = (map[p.category] ?? 0) + 1;
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    const min = minPrice === "" ? -Infinity : Number(minPrice);
    const max = maxPrice === "" ? Infinity : Number(maxPrice);
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (p.priceNC < min || p.priceNC > max) return false;
      if (ownership !== "all") {
        const owned = isOwned(p.sku);
        if (ownership === "owned" && !owned) return false;
        if (ownership === "unowned" && owned) return false;
      }
      if (q) {
        const groupTitle = p.category ? t(`shop.group.${p.category}.title`) : "";
        const song = p.category === "song" && p.unlockId ? SANTES_SONGS.find((s) => s.id === p.unlockId) : undefined;
        const haystack = normalize([p.name, p.description, at(p.name), at(p.description), p.sku, groupTitle, song?.title ?? ""].join(" "));
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
      }
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => a.priceNC - b.priceNC);
    else if (sort === "price-desc") list.sort((a, b) => b.priceNC - a.priceNC);
    else if (sort === "name") list.sort((a, b) => at(a.name).localeCompare(at(b.name), locale));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, inventory, query, category, sort, ownership, minPrice, maxPrice, locale, at]);

  const filtersActive = query !== "" || category !== "all" || ownership !== "all" || minPrice !== "" || maxPrice !== "" || sort !== "featured";
  const clearFilters = () => { setQuery(""); setCategory("all"); setSort("featured"); setOwnership("all"); setMinPrice(""); setMaxPrice(""); };

  // con orden distinto al de "destacados" mostramos una sola cuadrícula; si no, agrupado por categoría
  const grouped = sort === "featured" && category === "all";

  function renderCard(p: Product) {
    const owned = isOwned(p.sku);
    const cosmetic = isCosmetic(p.sku);
    const slot = SLOT_BY_CATEGORY[p.category];
    const active = cosmetic && slot ? equipped[slot] === p.sku : photoSku === p.sku;
    const isPhoto = p.category === "profile-avatar";
    const isSong = p.category === "song";
    const song = isSong && p.unlockId ? SANTES_SONGS.find((s) => s.id === p.unlockId) : undefined;
    const img = song?.bgImage ?? p.imageUrl ?? `/images/store/products/${p.sku}.svg`;
    const groupTitle = p.category === "game-character" ? "GEGANTS BROS" : GROUPS.some((g) => g.id === p.category) ? t(`shop.group.${p.category}.short`) : "NEXORA";
    return (
      <article key={p.sku} className="group overflow-hidden rounded-sm border border-white/10 bg-[#171720] text-white transition hover:-translate-y-1 hover:border-violet-400/60 hover:shadow-[0_18px_55px_rgba(80,55,180,.22)]">
        <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(circle_at_50%_35%,rgba(130,95,255,.28),transparent_70%),#101018]">
          {cosmetic ? <CosmeticPreview sku={p.sku} /> : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={song?.title ?? at(p.name)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" onError={fallbackImg} />
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
            <span className="rounded-sm bg-red-500/90 px-2.5 py-1 text-[10px] font-black tracking-widest">NEXORA</span>
            <span className="rounded-sm border border-white/25 bg-black/50 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white/80">{groupTitle}</span>
          </div>
          {owned && <span className="absolute left-3 top-3 rounded-sm bg-emerald-500/90 px-2 py-1 text-[10px] font-black tracking-widest text-black">{t("shop.card.owned")}</span>}
        </div>
        <div className="p-5">
          <h3 className="display text-2xl">{at(p.name)}</h3>
          <p className="mt-1 min-h-10 text-sm text-white/55">{at(p.description)}</p>
          <div className="mt-5 flex items-center justify-between gap-2">
            <b className="tech text-xl text-amber-300">{p.priceNC} <small className="text-xs text-white/45">NC</small></b>
            {owned && isPhoto ? (
              <button disabled={equipping !== null} onClick={() => equipProfilePhoto(p.sku)} className="rounded-lg border border-amber-300/40 px-3 py-2 text-xs font-bold text-amber-200 disabled:opacity-50">
                {equipping === p.sku ? <Spinner /> : active ? t("shop.card.applied") : t("shop.card.apply")}
              </button>
            ) : owned && p.category === "game-character" ? (
              <span className="rounded-lg border border-emerald-300/30 px-3 py-2 text-xs font-bold text-emerald-200">PERSONATGE DESBLOQUEJAT</span>
            ) : owned && isSong ? (
              <span className="rounded-lg border border-emerald-300/30 px-3 py-2 text-xs font-bold text-emerald-200">{t("shop.card.unlocked")}</span>
            ) : owned ? (
              <button onClick={() => applyCosmetic(p.sku, p.category)} className={`rounded-lg border px-3 py-2 text-xs font-bold ${active ? "border-emerald-300/50 bg-emerald-400/10 text-emerald-200" : "border-amber-300/40 text-amber-200"}`}>
                {active ? `${t("shop.card.appliedCheck")} · ${t("shop.card.remove")}` : t("shop.card.apply")}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                {cosmetic && COSMETICS[p.sku] && (
                  <button onClick={() => tryCosmetic(p.sku)} className="rounded-sm border border-white/25 px-3 py-2 text-xs font-bold text-white/80 transition hover:border-white/60">{t("shop.card.try")}</button>
                )}
                <button disabled={!user || busy !== null} onClick={() => buy(p.sku)} className="rounded-sm bg-red-600 px-4 py-2 text-xs font-black uppercase tracking-wider transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-45">
                  {busy === p.sku ? <Spinner /> : t("buy")}
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  const chip = (id: string, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setCategory(id)}
      aria-pressed={category === id}
      className={`flex shrink-0 items-center gap-2 border px-4 py-2 text-xs font-black uppercase tracking-widest transition ${category === id ? "border-amber-300 bg-amber-300 text-black" : "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/40 hover:text-white"}`}
    >
      {label}<span className={`tech text-[11px] ${category === id ? "text-black/60" : "text-white/40"}`}>{counts[id] ?? 0}</span>
    </button>
  );

  const selectClass = "field !rounded-sm !border-white/15 !bg-[#171720] !py-3 !text-sm";

  return (
    <div className="mx-auto max-w-[1680px] px-5 py-8 sm:px-8 lg:px-10">
      <section className="relative min-h-[390px] overflow-hidden border border-white/10 bg-[#111116] p-7 sm:p-12 lg:p-16">
        <div aria-hidden className="absolute inset-0 opacity-35" style={{ backgroundImage: "linear-gradient(110deg,transparent 35%,rgba(255,255,255,.08) 35.2%,transparent 35.6%), radial-gradient(ellipse at 80% 20%,rgba(255,70,85,.42),transparent 42%), radial-gradient(ellipse at 15% 100%,rgba(255,190,70,.16),transparent 40%)" }} />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,rgb(111_72_255/.32),transparent_45%),radial-gradient(ellipse_at_5%_100%,rgb(0_210_255/.16),transparent_40%)]" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-black tracking-[.28em] text-amber-300">NEXORA · ITEM SHOP</p>
            <h1 className="display mt-3 text-[clamp(3rem,9vw,6.5rem)] text-white">{t("shop.title1")} <span className="text-amber-300">{t("shop.title2")}</span></h1>
            <p className="mt-3 max-w-xl text-white/65">{t("shop.text")}</p>
            {/* buscador principal del hero */}
            <div className="relative mt-7 max-w-xl">
              <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("shop.searchPh")}
                aria-label={t("shop.searchAria")}
                className="field !rounded-sm !border-white/20 !bg-black/50 !py-4 !pl-12 !pr-14 !text-base"
              />
              {query ? (
                <button type="button" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label={t("shop.clearSearch")} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-lg text-white/60 hover:text-white">✕</button>
              ) : (
                <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 border border-white/20 px-2 py-0.5 text-xs text-white/45 sm:block">/</kbd>
              )}
            </div>
          </div>
          {user && <Link href="/wallet" className="border border-white/20 bg-black/45 px-5 py-4 text-right text-white transition hover:bg-black/50">
            <p className="text-xs tracking-widest text-white/55">{t("shop.balance")}</p><p className="tech text-3xl text-amber-300">{balance === null ? "…" : balance.toLocaleString(locale)} NC</p>
          </Link>}
        </div>
      </section>

      {(message || equipMessage) && <p role="status" className="mt-5 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/85">{equipMessage || message?.text}</p>}
      {!user && <p className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4 text-white/70">{t("shop.login1")}<Link href="/login?next=/shop" className="text-violet-300 underline">{t("shop.login2")}</Link>.</p>}

      {/* Categorías: única parte fija. Ocupa una sola fila, fondo sólido y no tapa los productos. */}
      <div className="sticky top-[68px] z-20 -mx-5 mt-6 border-y border-white/10 bg-[#0c0c11] px-5 py-2.5 shadow-[0_8px_18px_rgba(0,0,0,.45)] sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={t("shop.categories")}>
          {chip("all", t("shop.all"))}
          {GROUPS.filter((g) => counts[g.id]).map((g) => chip(g.id, t(`shop.group.${g.id}.short`)))}
        </div>
      </div>

      {/* Filtros: panel normal (no fijo). Se desplaza con la página y nunca cubre las tarjetas. */}
      <div className="mt-4 border border-white/10 bg-[#111116] p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_9rem_9rem_auto]">
          <label className="col-span-2 block min-w-0 lg:col-span-1">
            <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[.2em] text-white/50">{t("shop.sortBy")}</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as Sort)} className={selectClass}>
              {SORTS.map((id) => <option key={id} value={id}>{t(`shop.sort.${id}`)}</option>)}
            </select>
          </label>
          <label className="col-span-2 block min-w-0 lg:col-span-1">
            <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[.2em] text-white/50">{t("shop.show")}</span>
            <select value={ownership} onChange={(event) => setOwnership(event.target.value as Ownership)} className={selectClass} disabled={!user}>
              <option value="all">{t("shop.showAll")}</option>
              <option value="unowned">{t("shop.showUnowned")}</option>
              <option value="owned">{t("shop.showOwned")}</option>
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[.2em] text-white/50">{t("shop.priceMin")}</span>
            <input type="number" inputMode="numeric" min={0} value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder={String(priceBounds.min)} className={`${selectClass} w-full`} />
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[10px] font-black uppercase tracking-[.2em] text-white/50">{t("shop.priceMax")}</span>
            <input type="number" inputMode="numeric" min={0} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder={String(priceBounds.max)} className={`${selectClass} w-full`} />
          </label>
          <div className="col-span-2 flex items-end lg:col-span-1">
            <button type="button" onClick={clearFilters} disabled={!filtersActive} className="w-full border border-white/20 px-5 py-3 text-xs font-black uppercase tracking-widest text-white/80 transition hover:border-white/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 lg:w-auto">{t("shop.reset")}</button>
          </div>
        </div>
        {!loading && <p className="mt-3 text-xs text-white/55" aria-live="polite">{filtered.length} {t(filtered.length === 1 ? "shop.countOne" : "shop.countMany")}{filtersActive ? t("shop.countOf", { total: products.length }) : ""}</p>}
      </div>

      {loading ? <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72" />)}</div> : filtered.length === 0 ? (
        <div className="mt-12 border border-dashed border-white/15 bg-white/[0.03] p-12 text-center">
          <p className="display text-4xl text-white">{t("shop.emptyTitle")}</p>
          <p className="mx-auto mt-3 max-w-md text-white/60">{t("shop.emptyText", { q: query ? ` “${query}”` : "" })}</p>
          <button type="button" onClick={clearFilters} className="btn btn-primary mt-6">{t("shop.removeFilters")}</button>
        </div>
      ) : grouped ? (
        <div className="mt-12 space-y-20">
          {GROUPS.map((group) => {
            const items = filtered.filter((p) => p.category === group.id);
            if (!items.length) return null;
            return (
              <section key={group.id} className="scroll-mt-32">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
                  <div><p className="text-xs font-black tracking-[.24em] text-amber-300">{group.id === "game-character" ? "PERSONATGES DE GEGANTS BROS" : t(`shop.group.${group.id}.title`)}</p><p className="mt-1 text-sm text-dim">{group.id === "game-character" ? "Compra nous gegants i selecciona'ls per a cada mapa." : t(`shop.group.${group.id}.subtitle`)}</p></div>
                  <span className="tech text-sm text-white/40">{items.length}</span>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map(renderCard)}</div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map(renderCard)}</div>
      )}
      <p className="mt-12 text-center text-xs text-dim">{t("shop.note")}</p>
    </div>
  );
}