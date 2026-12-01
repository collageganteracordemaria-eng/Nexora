import { GamesView } from "@/views/games/GamesView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Jocs gratuïts en línia", description: "Explora el catàleg de NEXORA: Santes Tiles i nous videojocs d'arcade inspirats en Mataró.", pathname: "/games" });

export default function GamesPage() {
  return <GamesView />;
}
