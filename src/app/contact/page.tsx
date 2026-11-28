import type { Metadata } from "next";
import { ContactView } from "@/views/contact/ContactView";

export const metadata: Metadata = { title: "Contacte", description: "Escriu a l'equip de NEXORA: suport, compres, errors i idees." };

export default function ContactPage() {
  return <ContactView />;
}
