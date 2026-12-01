import { RequireAuth } from "@/components/shared/RequireAuth";
import { MissionsView } from "@/views/missions/MissionsView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Missions de NEXORA", description: "Completa reptes i missions dins de la plataforma NEXORA.", pathname: "/missions", index: false });

export default function MissionsPage() {
  return <RequireAuth what="les missions"><MissionsView /></RequireAuth>;
}
