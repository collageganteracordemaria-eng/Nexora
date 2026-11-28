import type { Metadata } from "next";
import { ResetView } from "@/views/auth/ResetView";

export const metadata: Metadata = { title: "Contrasenya nova" };

export default function ResetPasswordPage() {
  return <ResetView />;
}
