import { ContactView } from "@/views/contact/ContactView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Contacte", description: "Contacta amb l'equip de NEXORA per a ajuda, incidències, idees o preguntes sobre els videojocs.", pathname: "/contact" });

export default function ContactPage() {
  return <ContactView />;
}
