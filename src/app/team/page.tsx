import { TeamView } from "@/views/team/TeamView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Equip i desenvolupament de NEXORA", description: "Coneix Aniol, el desenvolupador de NEXORA, i descobreix els projectes i les eines que fan possible la plataforma.", pathname: "/team" });

export default function TeamPage() {
  return <TeamView />;
}
