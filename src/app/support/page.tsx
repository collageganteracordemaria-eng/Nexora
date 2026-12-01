import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { ROUTES } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Ajuda i preguntes freqüents", description: "Troba respostes sobre com jugar a NEXORA, els comptes, els rècords, les missions i l'assistència.", pathname: "/support" });

const FAQ = [
  ["Com recupero la meva contrasenya?", "A la pàgina d'entrada, prem «Has oblidat la contrasenya?». T'enviarem un enllaç per correu que caduca en 1 hora."],
  ["Per què he rebut un correu d'accés al meu compte?", "Enviem un avís cada vegada que algú entra al teu compte. Si l'accés és des d'un dispositiu nou, l'avís és una alerta. Si no has estat tu, canvia la contrasenya."],
  ["Com guanyo Nexora Coins?", "Completant missions, jugant a Santes Tiles o comprant paquets de monedes a la botiga."],
  ["He fet una compra i no veig les monedes", "Espera un minut i actualitza el moneder. Si persisteix, escriu-nos des de Contacte amb l'hora de la compra."],
  ["Puc jugar sense compte?", "Sí. Però només guardem rècords, missions i monedes si tens compte."],
  ["He trobat un error", "Explica'ns què feies i amb quin navegador a la pàgina de contacte o al fòrum, categoria «Preguntes»."],
] as const;

export default function SupportPage() {
  return (
    <div>
      <PageHero kicker="Centre d'ajuda" accent="cyan" title={<>Com et <span className="text-grad">ajudem?</span></>} text="Les respostes a les dubtes més habituals. Si no hi trobes la teva, escriu-nos.">
        <Link href={ROUTES.contact} className="btn btn-primary">Contactar</Link>
        <Link href={ROUTES.community} className="btn">Preguntar a la comunitat</Link>
      </PageHero>
      <section className="mx-auto max-w-[1000px] px-5 py-14 sm:px-10">
        <div className="space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="panel group p-5 open:border-neon-violet/50">
              <summary className="display flex cursor-pointer list-none items-center justify-between gap-4 text-2xl">{q}<span className="text-neon-cyan transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-dim">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
