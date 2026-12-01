import { createPageMetadata } from "@/lib/seo";
import { ResetView } from "@/views/auth/ResetView";

export const metadata = createPageMetadata({ title: "Canviar la contrasenya", description: "Defineix una contrasenya nova per al teu compte de NEXORA.", pathname: "/reset-password", index: false });

export default function ResetPasswordPage() {
  return <ResetView />;
}
