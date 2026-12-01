import { RequireAuth } from "@/components/shared/RequireAuth";
import { CommunityView } from "@/views/community/CommunityView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Comunitat", description: "Fòrum de NEXORA per compartir preguntes, idees i rècords amb altres jugadors.", pathname: "/community", index: false });

export default function CommunityPage() {
  return <RequireAuth what="la comunitat"><CommunityView /></RequireAuth>;
}
