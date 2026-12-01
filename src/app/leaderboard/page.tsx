import { LeaderboardView } from "@/views/leaderboard/LeaderboardView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Rànquing de Santes Tiles", description: "Consulta les millors puntuacions i els rècords de la comunitat de NEXORA a Santes Tiles.", pathname: "/leaderboard" });

export default function LeaderboardPage() {
  return <LeaderboardView />;
}
