import { AboutMeView } from "@/views/about-me/AboutMeView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Qui hi ha darrere de NEXORA", description: "Coneix la història, el desenvolupament i les idees que hi ha darrere de NEXORA.", pathname: "/about-me" });

export default function AboutMePage() {
  return <AboutMeView />;
}
