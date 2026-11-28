"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { AvatarCanvas } from "./AvatarCanvas";

/** Cabeza y hombros del personaje guardado (para cabeceras). Mientras carga, muestra el emoji de la cuenta. */
export function AvatarBadge({ fallback = "🦊", className = "h-28 w-28" }: { fallback?: string; className?: string }) {
  const { token } = useAuth();
  const [look, setLook] = useState<{ equipped: Record<string, string>; icons: Record<string, string>; photo?: string } | null>(null);
  useEffect(() => {
    if (!token) return;
    api.get<{ equipped: Record<string, string>; owned: { sku: string; icon?: string }[] }>("/economy/avatar", { token })
      .then((a) => setLook({ equipped: a.equipped, icons: Object.fromEntries(a.owned.map((o) => [o.sku, o.icon || "✦"])) }))
      .catch(() => undefined);
  }, [token]);
  return (
    <div className={`nx-avatar grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line-2 bg-void/60 ${className}`}>
      <img src={look?.photo || "/images/avatars/default-profile.svg"} alt="Foto de perfil" className="h-full w-full object-cover" />
    </div>
  );
}