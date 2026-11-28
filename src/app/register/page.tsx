import type { Metadata } from "next";
import { RegisterView } from "@/views/auth/RegisterView";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Regístrate gratis a NEXORA y empieza a jugar en segundos.",
};

export default function RegisterPage() {
  return <RegisterView />;
}