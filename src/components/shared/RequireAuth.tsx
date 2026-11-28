"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

/** Solo deja ver el contenido con la sesión iniciada. Sin sesión, invita a entrar o crear cuenta. */
export function RequireAuth({ children, what = "aquesta secció" }: { children: React.ReactNode; what?: string }) {
  const { user, isLoading } = useAuth();
  const { t, tr } = useLanguage();
  const next = usePathname() || "/";
  if (isLoading) return <div className="mx-auto max-w-[1800px] px-5 py-16 sm:px-10"><div className="skeleton h-72" /></div>;
  if (!user) {
    return (
      <section className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="label">{t("req.kicker")}</p>
        <h1 className="display mt-3 text-5xl">{t("req.title")}</h1>
        <p className="mt-4 text-dim">{t("req.text", { what: tr(`what.${what}`, what) })}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href={`${ROUTES.login}?next=${encodeURIComponent(next)}`} className="btn btn-primary">{t("req.login")}</Link>
          <Link href={`${ROUTES.register}?next=${encodeURIComponent(next)}`} className="btn">{t("req.register")}</Link>
        </div>
      </section>
    );
  }
  return <>{children}</>;
}

/** Renderiza a los hijos solo si hay sesión (para secciones de la home). */
export function AuthOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : null;
}