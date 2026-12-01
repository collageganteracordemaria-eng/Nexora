import { HomeView } from "@/views/home/HomeView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "NEXORA | Videojocs gratuïts en línia de Mataró",
  description: "Juga gratuïtament des del navegador a Santes Tiles i descobreix NEXORA, una plataforma de videojocs creada a Mataró.",
  pathname: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return <HomeView />;
}
