import { RequireAuth } from "@/components/shared/RequireAuth";
import type { Metadata } from "next";
import { MissionsView } from "@/views/missions/MissionsView";

export const metadata: Metadata = { title: "Missions", description: "Completa missions generals de NEXORA i guanya Nexora Coins." };

export default function MissionsPage() {
  return <RequireAuth what="les missions"><MissionsView /></RequireAuth>;
}
