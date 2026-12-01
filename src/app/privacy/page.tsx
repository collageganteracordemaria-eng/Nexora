import { Legal } from "@/components/ui/Legal";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Política de privacitat", description: "Consulta com NEXORA tracta les dades del compte, el progrés dels jocs, les compres i els missatges.", pathname: "/privacy" });

export default function PrivacyPage() {
  return (
    <Legal kicker="Informació legal" title={<>Priva<span className="text-grad">citat</span></>} intro="Només guardem les dades necessàries per fer funcionar el teu compte, els rànquings i la botiga." sections={[
      ["Quines dades guardem", "Nom, correu electrònic, contrasenya (xifrada), progrés dels jocs, compres i els missatges que publiques al fòrum o ens envies pel formulari de contacte."],
      ["Correus que t'enviem", "Correus de seguretat i de servei: benvinguda, avís d'inici de sessió (inclou IP i dispositiu aproximats), recuperació de contrasenya i rebuts de compra. Els enviem amb el proveïdor Resend."],
      ["Pagaments", "Els pagaments amb targeta els processa Stripe. NEXORA no guarda mai el número de la teva targeta."],
      ["Els teus drets", "Pots demanar-nos accedir a les teves dades, corregir-les o esborrar el teu compte escrivint des de la pàgina de contacte."],
    ]} />
  );
}
