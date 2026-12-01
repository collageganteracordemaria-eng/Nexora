import { RequireAuth } from "@/components/shared/RequireAuth";
import { StoreView } from "@/views/shop/StoreView";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Botiga de NEXORA", description: "Descobreix els elements cosmètics i les opcions de personalització de NEXORA.", pathname: "/shop", index: false });

export default function ShopPage() {
  return <RequireAuth what="la botiga"><StoreView /></RequireAuth>;
}
