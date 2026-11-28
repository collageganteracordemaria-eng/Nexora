import type { Metadata } from "next";
import { TeamView } from "@/views/team/TeamView";

export const metadata: Metadata = {
  title: "Equip i crèdits",
  description: "Qui ha dissenyat i desenvolupat NEXORA: l'equip, els projectes i què hi ha dins de la plataforma.",
};

export default function TeamPage() {
  return <TeamView />;
}