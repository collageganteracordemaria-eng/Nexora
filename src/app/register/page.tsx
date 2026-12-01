import { RegisterView } from "@/views/auth/RegisterView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Crear un compte", description: "Crea el teu compte gratuït de NEXORA per desar rècords, missions i progrés.", pathname: "/register", index: false });

export default function RegisterPage() {
  return <RegisterView />;
}
