import { LoginView } from "@/views/auth/LoginView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Iniciar sessió", description: "Accedeix al teu compte de NEXORA per jugar i desar el teu progrés.", pathname: "/login", index: false });

export default function LoginPage() {
  return <LoginView />;
}
