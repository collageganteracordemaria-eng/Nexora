import { HomeView } from "@/views/home/HomeView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "NEXORA Platform | Jocs gratuïts en línia de Mataró",
  description: "NEXORA Platform és una plataforma independent de videojocs gratuïts creada a Mataró. Juga a Santes Tiles i descobreix jocs catalans des del navegador.",
  pathname: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return <HomeView />;
}
