"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { Spinner } from "@/components/ui/Loaders";
import { AuthShell } from "./AuthShell";

export function ForgotView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      router.push(`${ROUTES.reset}?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No s'ha pogut enviar el correu. Torna-ho a provar.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthShell kicker="Recuperar accés" art="santes-tiles" headline={<>Tothom<br />perd una<br /><span className="text-grad">contrasenya.</span></>}>
      <p className="kicker">Contrasenya</p>
      <h2 className="display mt-3 text-5xl">Recuperar accés</h2>
      {sent ? (
        <div className="mt-8 rounded-xl border border-neon-lime/50 bg-neon-lime/10 p-5">
          <p className="text-lg font-bold text-neon-lime">Revisa el teu correu 📬</p>
          <p className="mt-2 text-dim">Si <b className="text-fg">{email}</b> té un compte, t&apos;hem enviat un enllaç per crear una contrasenya nova. Caduca d&apos;aquí a 1 hora. Mira també el correu brossa.</p>
        </div>
      ) : (
        <>
          <p className="mt-3 text-dim">Escriu el correu del teu compte i t&apos;enviarem un enllaç per restablir-la.</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="label mb-2 block">Correu electrònic</span>
              <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@correu.com" className="field" />
            </label>
            {error && <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{error}</p>}
            <button type="submit" disabled={sending} className="btn btn-primary btn-block text-xl">{sending ? <><Spinner /> Enviant…</> : "Enviar codi"}</button>
          </form>
        </>
      )}
      <p className="mt-8 text-center text-dim">
        <Link href={ROUTES.login} className="font-bold text-neon-cyan underline decoration-neon-cyan/40 underline-offset-4">← Tornar a entrar</Link>
      </p>
    </AuthShell>
  );
}
