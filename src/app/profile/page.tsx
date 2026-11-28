"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Language } from "@/context/LanguageContext";
import { useWallet } from "@/hooks/useEconomy";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { api } from "@/lib/api";
import { LoginPrompt } from "@/components/shared/LoginPrompt";
import { ProductGlyph } from "@/components/shared/ProductGlyph";
import { PageLoader, Skeleton } from "@/components/ui/Loaders";

type Me = {
  id: string; name: string; email: string; avatar: string; xp: number; level: number;
  language: string; profileAvatarUrl?: string; profileAvatarSku?: string; bio: string; publicProfile: boolean; showActivity: boolean;
  notificationsEnabled: boolean; createdAt?: string;
};

const initialSettings = { publicProfile: true, showActivity: true, notificationsEnabled: true };

export default function ProfilePage() {
  const { user, token, isLoading } = useAuth();
  const { t, setLanguage: applyLanguage } = useLanguage();
  const { data: wallet, loading: walletLoading } = useWallet(token);
  const at = useAutoTranslate((wallet?.inventory ?? []).map((item) => item.name));
  const [me, setMe] = useState<Me | null>(null);
  const [gameProgress, setGameProgress] = useState<{ xp?: number; level?: number } | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [language, setLanguage] = useState("ca");
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    api.get<{ xp?: number; level?: number }>("/games/me/missions", { token }).then(setGameProgress).catch(() => undefined);
    api.get<Me>("/users/me", { token }).then((profile) => {
      setMe(profile); setName(profile.name); setBio(profile.bio ?? ""); setLanguage(profile.language ?? "ca");
      setSettings({ publicProfile: profile.publicProfile ?? true, showActivity: profile.showActivity ?? true, notificationsEnabled: profile.notificationsEnabled ?? true });
    }).catch(() => setNotice({ kind: "error", text: "No se ha podido cargar tu perfil." }));
  }, [token]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setSaving(true); setNotice(null);
    try {
      const updated = await api.patch<Me>("/users/profile", { name: name.trim(), bio: bio.trim(), language, ...settings }, { token });
      setMe(updated); setName(updated.name); applyLanguage(language as Language); window.dispatchEvent(new Event("nexora:profile"));
      setNotice({ kind: "ok", text: "Tu perfil y configuración se han guardado." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "No se han podido guardar los cambios." });
    } finally { setSaving(false); }
  }

  if (isLoading) return <PageLoader label="Cargando perfil…" />;
  if (!user) return <LoginPrompt title="Tu perfil" next="/profile" text={t("login")} />;

  const displayName = me?.name || user.name;
  const xp = gameProgress?.xp ?? me?.xp ?? user.xp ?? 0;
  const level = gameProgress?.level ?? me?.level ?? user.level ?? 1;
  let xpRemaining = xp;
  let xpToNext = 100;
  for (let current = 1; current < level; current += 1) { xpRemaining = Math.max(0, xpRemaining - xpToNext); xpToNext = Math.floor(100 * Math.pow(1.35, current)); }
  const levelProgress = Math.max(4, Math.min(100, (xpToNext > 0 ? xpRemaining / xpToNext : 0) * 100));


  return (
    <main className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><p className="kicker">NEXORA IDENTITY</p><h1 className="display mt-3 text-[clamp(3rem,8vw,6rem)]">MI <span className="text-grad">PERFIL</span></h1><p className="mt-2 text-dim">Tu identidad, tus logros y todo lo que has desbloqueado.</p></div>
        <Link href="/shop" className="btn btn-primary inline-flex">Ver fotos de perfil en la tienda ↗</Link>
      </div>

      <section className="panel panel-glow relative mt-8 overflow-hidden p-7 sm:p-9">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(600px_260px_at_0%_0%,rgb(var(--violet)/0.25),transparent_70%),radial-gradient(500px_260px_at_100%_100%,rgb(var(--cyan)/0.13),transparent_70%)]" />
        <div className="relative grid items-center gap-6 sm:grid-cols-[auto_1fr_auto]">
          <div className="nx-avatar grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line-2 bg-void/60">
            <img src={me?.profileAvatarUrl || "/images/avatars/default-profile.svg"} alt="Foto de perfil" className="h-full w-full object-cover" />
          </div>
          <div><h2 className="display text-5xl">{displayName}</h2><p className="mt-1 text-dim">{me?.email || user.email}</p><div className="mt-4 max-w-sm"><div className="h-2.5 overflow-hidden rounded-full border border-line bg-void/70"><div className="h-full rounded-full bg-gradient-to-r from-neon-cyan via-neon-violet to-neon-pink" style={{ width: `${levelProgress}%` }} /></div><p className="label mt-2 text-dim">{xp.toLocaleString("es-ES")} XP · {Math.max(0, Math.ceil(xpToNext - xpRemaining))} XP para el siguiente nivel</p></div></div>
          <div className="sm:text-right"><p className="label text-dim">NIVEL</p><p className="tech text-7xl leading-none text-neon-cyan">{level}</p></div>
        </div>
      </section>

      {notice && <p role="status" className={`mt-5 rounded-xl border px-4 py-3 ${notice.kind === "ok" ? "border-neon-lime/40 bg-neon-lime/10 text-neon-lime" : "border-neon-pink/40 bg-neon-pink/10 text-neon-pink"}`}>{notice.text}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
        <form id="profile-settings-form" onSubmit={saveProfile} className="panel p-6 sm:p-8">
          <div className="mb-6"><p className="kicker">ACCOUNT SETTINGS</p><h2 className="display mt-1 text-4xl">Datos del perfil</h2><p className="mt-1 text-sm text-dim">Actualiza cómo te ve la comunidad de NEXORA.</p></div>
          <div className="space-y-5">
            <label className="block"><span className="label text-dim">Nombre visible</span><input required minLength={2} maxLength={32} value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-void/60 px-4 py-3 text-white outline-none transition focus:border-neon-cyan/60" placeholder="Tu nombre" /></label>
            <label className="block"><span className="label text-dim">Correo electrónico</span><input disabled value={me?.email || user.email} className="mt-2 w-full rounded-xl border border-line bg-void/40 px-4 py-3 text-white opacity-60" /><span className="mt-1 block text-xs text-dim">El correo de acceso no se puede modificar desde aquí.</span></label>
            <label className="block"><span className="label text-dim">Biografía</span><textarea maxLength={180} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="mt-2 w-full resize-y rounded-xl border border-line bg-void/60 px-4 py-3 text-white outline-none transition focus:border-neon-cyan/60" placeholder="Cuéntale algo a la comunidad…" /><span className="mt-1 block text-right text-xs text-dim">{bio.length}/180</span></label>
            <label className="block"><span className="label text-dim">Idioma de la plataforma</span><select value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-void/60 px-4 py-3 text-white outline-none transition focus:border-neon-cyan/60"><option value="ca">Català</option><option value="es">Español</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option></select></label>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-dim">Los cambios se guardan en tu cuenta.</span><button disabled={saving || !name.trim()} className="btn btn-primary min-w-36">{saving ? "Guardando…" : "Guardar cambios"}</button></div>
        </form>

        <div className="space-y-8">
          <section id="settings" className="panel p-6 sm:p-8 scroll-mt-24">
            <p className="kicker">PRIVACY & PREFERENCES</p><h2 className="display mt-1 text-4xl">Configuración</h2><p className="mt-1 text-sm text-dim">Controla tu presencia y las notificaciones.</p>
            <div className="mt-6 space-y-4">
              {([
                ["publicProfile", "Perfil público", "Permite que otros jugadores vean tu perfil."],
                ["showActivity", "Mostrar actividad", "Enseña tus logros y actividad reciente."],
                ["notificationsEnabled", "Notificaciones", "Recibe avisos importantes de NEXORA."],
              ] as const).map(([key, title, description]) => <label key={key} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-void/40 p-4"><span><span className="block font-bold">{title}</span><span className="mt-1 block text-xs text-dim">{description}</span></span><input type="checkbox" checked={settings[key]} onChange={(e) => setSettings((current) => ({ ...current, [key]: e.target.checked }))} className="h-5 w-5 accent-cyan-400" /></label>)}
            </div>
            <button type="submit" form="profile-settings-form" disabled={saving || !me} className="btn btn-primary mt-5 w-full">{saving ? "Guardando…" : "Guardar configuración"}</button>

          </section>

          <Link href="/wallet" className="panel block p-6 transition hover:-translate-y-1 hover:border-neon-amber/50 sm:p-8"><p className="label text-dim">NEXORA COINS</p>{walletLoading ? <Skeleton className="mt-3 h-14 w-48" /> : <p className="tech mt-2 text-5xl text-neon-amber">{(wallet?.balance ?? 0).toLocaleString("es-ES")} <span className="text-xl text-dim">NC</span></p>}<span className="label mt-4 inline-block text-neon-cyan">Abrir monedero →</span></Link>
        </div>
      </div>



      <section className="panel mt-8 p-6 sm:p-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="kicker">YOUR COLLECTION</p><h2 className="display mt-1 text-4xl">Mi inventario</h2></div><Link href="/shop" className="label text-neon-cyan">Visitar tienda →</Link></div>
        {walletLoading ? <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-16"/><Skeleton className="h-16"/><Skeleton className="h-16"/></div> : wallet?.inventory.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{wallet.inventory.map((item) => <li key={item._id} className="flex items-center gap-3 rounded-xl border border-line bg-void/50 p-3"><ProductGlyph sku={item.sku ?? ""} className="h-11 w-11 shrink-0"/><span className="font-bold">{at(item.name)}</span><span className="tag tag-violet ml-auto">×{item.quantity}</span></li>)}</ul> : <p className="mt-4 text-dim">Todavía no has comprado objetos. Explora la tienda para empezar tu colección.</p>}
      </section>
    </main>
  );
}