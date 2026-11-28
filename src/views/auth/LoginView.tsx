"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth, ApiError } from "@/context/AuthContext";
import { ROUTES } from "@/lib/routes";
import { Spinner } from "@/components/ui/Loaders";
import { AuthShell } from "./AuthShell";

export function LoginView() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No s'ha pogut iniciar la sessió. Revisa les dades.");
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell kicker="Player one" art="santes-tiles" headline={<>La partida<br />segueix <span className="text-grad">on</span><br />la vas deixar.</>}>
      <p className="kicker">Entrar</p>
      <h2 className="display mt-3 text-6xl">Tornes!</h2>
      <p className="mt-3 text-dim">Entra i continua pujant al rànquing.</p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-5">
        <label className="block">
          <span className="label mb-2 block">Correu electrònic</span>
          <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@correu.com" className="field" />
        </label>
        <label className="block">
          <span className="label mb-2 flex items-center justify-between">Contrasenya <Link href={ROUTES.forgot} className="text-[0.72rem] normal-case tracking-wider text-neon-cyan hover:underline">Has oblidat la contrasenya?</Link></span>
          <input type="password" required maxLength={72} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="La teva contrasenya" className="field" />
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">
            {error}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-block text-xl">
          {isSubmitting ? (<><Spinner /> Entrant…</>) : "Entrar a NEXORA"}
        </button>
      </form>

      <p className="mt-8 text-center text-dim">
        Encara no tens compte?{" "}
        <Link href={ROUTES.register} className="font-bold text-neon-cyan underline decoration-neon-cyan/40 underline-offset-4 transition hover:decoration-neon-cyan">Crea&apos;l aquí</Link>
      </p>
    </AuthShell>
  );
}
