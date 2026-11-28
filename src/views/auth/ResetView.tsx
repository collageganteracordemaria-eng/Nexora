"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { Spinner } from "@/components/ui/Loaders";
import { AuthShell } from "./AuthShell";

/** Dos entradas: con el CÓDIGO que llega al correo (olvidé mi contraseña) o con el ENLACE del aviso de acceso (?token=). */
export function ResetView() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setToken(q.get("token") || "");
    setEmail(q.get("email") || "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== repeat) return setError("Les contrasenyes no coincideixen.");
    setSending(true);
    try {
      await api.post("/auth/reset-password", token ? { token, password } : { email: email.trim(), code: code.trim(), password });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No s'ha pogut canviar la contrasenya.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthShell kicker="Contrasenya nova" art="santes-tiles" headline={<>Una clau<br /><span className="text-grad">nova</span> i<br />a jugar.</>}>
      <p className="kicker">Restablir</p>
      <h2 className="display mt-3 text-5xl">Contrasenya nova</h2>
      {done ? (
        <div className="mt-8 space-y-5">
          <p className="rounded-xl border border-neon-lime/50 bg-neon-lime/10 p-5 text-lg font-bold text-neon-lime">Contrasenya actualitzada ✓</p>
          <p className="text-dim">Per seguretat s&apos;han tancat les altres sessions obertes.</p>
          <Link href={ROUTES.login} className="btn btn-primary btn-block text-xl">Entrar a NEXORA</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          {!token && (
            <>
              <p className="text-dim">T&apos;hem enviat un codi de 6 xifres al correu del compte. Escriu-lo aquí (caduca en 15 minuts).</p>
              <label className="block">
                <span className="label mb-2 block">Correu electrònic</span>
                <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@correu.com" className="field" />
              </label>
              <label className="block">
                <span className="label mb-2 block">Codi de 6 xifres</span>
                <input inputMode="numeric" pattern="\d{6}" required maxLength={6} autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="123456" className="field tech text-2xl tracking-[0.4em]" />
              </label>
            </>
          )}
          <label className="block">
            <span className="label mb-2 block">Contrasenya nova</span>
            <input type="password" required minLength={10} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínim 10, amb lletres i números" className="field" />
          </label>
          <label className="block">
            <span className="label mb-2 block">Repeteix-la</span>
            <input type="password" required minLength={10} maxLength={72} autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} placeholder="Torna a escriure-la" className="field" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{error}</p>}
          <button type="submit" disabled={sending} className="btn btn-primary btn-block text-xl">{sending ? <><Spinner /> Guardant…</> : "Canviar contrasenya"}</button>
          {!token && <p className="text-center text-sm text-dim">No t&apos;ha arribat? <Link href={ROUTES.forgot} className="font-bold text-neon-cyan underline underline-offset-4">Demana&apos;n un altre</Link></p>}
        </form>
      )}
    </AuthShell>
  );
}
