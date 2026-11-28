import { RequireAuth } from "@/components/shared/RequireAuth";
import type { Metadata } from "next";
import { CommunityView } from "@/views/community/CommunityView";

export const metadata: Metadata = { title: "Comunitat", description: "Fòrum de NEXORA: preguntes, idees, rècords i converses entre jugadors." };

export default function CommunityPage() {
  return <RequireAuth what="la comunitat"><CommunityView /></RequireAuth>;
}
