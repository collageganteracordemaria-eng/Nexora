import { createPageMetadata } from "@/lib/seo";
import { ForgotView } from "@/views/auth/ForgotView";

export const metadata = createPageMetadata({ title: "Recuperar la contrasenya", description: "Recupera l'accés al teu compte de NEXORA.", pathname: "/forgot-password", index: false });

export default function ForgotPasswordPage() {
  return <ForgotView />;
}
