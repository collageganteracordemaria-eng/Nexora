"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

/** Punto de estado: consulta /health del backend. */
export function StatusPill() {
  const { t } = useLanguage();
  const [state, setState] = useState<"loading" | "ok" | "down">("loading");
  useEffect(() => {
    let alive = true;
    api.get<{ status: string }>("/health")
      .then((h) => alive && setState(h.status === "ok" ? "ok" : "down"))
      .catch(() => alive && setState("down"));
    return () => { alive = false; };
  }, []);
  const color = state === "ok" ? "bg-neon-lime" : state === "down" ? "bg-neon-pink" : "bg-neon-amber";
  const label = state === "ok" ? t("status.ok") : state === "down" ? t("status.down") : t("status.loading");
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line-2 bg-panel/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-dim">
      <span className={`h-2.5 w-2.5 rounded-full ${color} ${state === "ok" ? "shadow-[0_0_10px_rgb(var(--lime))]" : ""}`} />
      {label}
    </span>
  );
}

export function BackToTop() {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="btn btn-sm"
      aria-label={t("footer.backTopAria")}
    >
      {t("footer.backTop")}
    </button>
  );
}