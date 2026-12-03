
import { HomeView } from "@/views/home/HomeView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "NEXORA Platform | Videojocs gratuïts en línia",
  description:
    "Descobreix NEXORA Platform, una plataforma independent de videojocs gratuïts creada a Mataró. Juga des del navegador, descobreix jocs originals i viu l'experiència NEXORA.",
  pathname: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return <HomeView />;
}
