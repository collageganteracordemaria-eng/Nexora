import type { Metadata } from "next";
import { ForgotView } from "@/views/auth/ForgotView";

export const metadata: Metadata = { title: "Recuperar contrasenya" };

export default function ForgotPasswordPage() {
  return <ForgotView />;
}
