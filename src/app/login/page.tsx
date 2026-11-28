import type { Metadata } from "next";
import { LoginView } from "@/views/auth/LoginView";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de NEXORA para seguir jugando y guardar tu progreso.",
};

export default function LoginPage() {
  return <LoginView />;
}