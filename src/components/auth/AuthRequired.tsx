"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export function AuthRequired({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <main className="mx-auto max-w-5xl px-6 py-24 text-dim">Comprovant la sessió…</main>;
  if (!user) return (
    <main className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="kicker">Àrea de membres</p>
      <h1 className="display mt-4 text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-lg text-dim">Inicia sessió o crea un compte per accedir a aquesta secció i conservar el teu progrés.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link className="btn btn-primary" href={`/login?next=${encodeURIComponent(typeof window === "undefined" ? "/" : window.location.pathname)}`}>Iniciar sessió</Link>
        <Link className="btn" href="/register">Crear compte</Link>
      </div>
    </main>
  );
  return <>{children}</>;
}
