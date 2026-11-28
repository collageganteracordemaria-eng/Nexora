import type { Metadata } from "next";
import { LeaderboardView } from "@/views/leaderboard/LeaderboardView";

export const metadata: Metadata = {
  title: "Rànquing",
  description: "Els millors jugadors de Santes Tiles a NEXORA.",
};

export default function LeaderboardPage() {
  return <LeaderboardView />;
}