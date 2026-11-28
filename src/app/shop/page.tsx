import { RequireAuth } from "@/components/shared/RequireAuth";
import type { Metadata } from "next";
import { StoreView } from "@/views/shop/StoreView";

export const metadata: Metadata = { title: "Botiga", description: "Marcs de perfil, efectes i temes de NEXORA." };

export default function ShopPage() {
  return <RequireAuth what="la botiga"><StoreView /></RequireAuth>;
}
