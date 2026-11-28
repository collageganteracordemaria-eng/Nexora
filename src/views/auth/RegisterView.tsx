"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth, ApiError } from "@/context/AuthContext";
import { ROUTES } from "@/lib/routes";
import { Spinner } from "@/components/ui/Loaders";
import { AuthShell } from "./AuthShell";

export function RegisterView() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Les contrasenyes no coincideixen.");
      return;
    }
    setIsSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No s'ha pogut crear el compte. Torna-ho a provar.");
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell kicker="Compte gratuït" art="gegants-runner" headline={<>La teva<br />història<br />comença <span className="text-grad">aquí.</span></>}>
      <p className="kicker">Crear compte</p>
      <h2 className="display mt-3 text-6xl">Entra al joc.</h2>
      <p className="mt-3 text-dim">El teu compte. Les teves partides. Els teus rècords.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <label className="block">
          <span className="label mb-2 block">Nom de jugador</span>
          <input type="text" required minLength={2} maxLength={32} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Com et diem?" className="field" />
        </label>
        <label className="block">
          <span className="label mb-2 block">Correu electrònic</span>
          <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@correu.com" className="field" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label mb-2 block">Contrasenya</span>
            <input type="password" required minLength={10} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínim 10, amb lletres i números" className="field" />
          </label>
          <label className="block">
            <span className="label mb-2 block">Repeteix-la</span>
            <input type="password" required minLength={10} maxLength={72} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Una altra vegada" className="field" />
          </label>
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">
            {error}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-block text-xl">
          {isSubmitting ? (<><Spinner /> Creant el compte…</>) : "Crear el meu compte"}
        </button>
      </form>

      <p className="mt-7 text-center text-dim">
        Ja en formes part?{" "}
        <Link href={ROUTES.login} className="font-bold text-neon-cyan underline decoration-neon-cyan/40 underline-offset-4 transition hover:decoration-neon-cyan">Inicia sessió</Link>
      </p>
    </AuthShell>
  );
}
