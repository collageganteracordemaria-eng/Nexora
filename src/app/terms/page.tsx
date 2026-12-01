import { Legal } from "@/components/ui/Legal";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Termes d'ús", description: "Condicions d'ús de NEXORA, els seus videojocs, comptes, contingut i funcions de la plataforma.", pathname: "/terms" });

export default function TermsPage() {
  return (
    <Legal kicker="Informació legal" title={<>Termes <span className="text-grad">d&apos;ús</span></>} intro="En utilitzar NEXORA acceptes fer un ús responsable de la plataforma i respectar les normes bàsiques de convivència i seguretat." sections={[
      ["Ús de la plataforma", "No pots utilitzar els serveis per a activitats il·legals, interferir amb el seu funcionament ni intentar accedir a comptes o dades d'altres persones."],
      ["Comptes i contingut", "Ets responsable de la seguretat de les teves credencials i de l'activitat feta des del teu compte. El contingut que publiques al fòrum ha de respectar la resta de jugadors; podem esborrar missatges que incompleixin les normes."],
      ["Compres i Nexora Coins", "Les Nexora Coins serveixen per a objectes cosmètics dins de NEXORA i no tenen valor fora de la plataforma. Rebràs un correu amb el rebut de cada compra."],
      ["Disponibilitat", "Els jocs i funcions poden evolucionar, actualitzar-se o no estar disponibles temporalment per manteniment."],
    ]} />
  );
}
