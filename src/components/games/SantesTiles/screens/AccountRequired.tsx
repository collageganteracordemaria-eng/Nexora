"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import styles from "../css/SantesTiles.module.css";

export function AccountRequired({ children, what = "aquesta secció" }: { children: React.ReactNode; what?: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div>
        <div className={styles.pSkel} />
        <div className={styles.pSkel} />
        <div className={styles.pSkel} />
      </div>
    );
  }
  if (!user) {
    return (
      <div className={styles.pGate}>
        <h2 className={styles.pTitle} style={{ fontSize: 22 }}>Funció de membres</h2>
        <p>Inicia sessió o crea un compte gratuït per veure {what}, les estadístiques i el rànquing online.</p>
        <Link href="/login?next=/games/santes-tiles" className={styles.pGateBtn}>Iniciar sessió</Link>
        <Link href="/register?next=/games/santes-tiles" style={{ color: "#e8c86a", fontSize: 13 }}>Crear un compte</Link>
      </div>
    );
  }
  return <>{children}</>;
}
