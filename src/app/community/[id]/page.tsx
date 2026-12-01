import { RequireAuth } from "@/components/shared/RequireAuth";
import { ThreadView } from "@/views/community/ThreadView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Fil de la comunitat", robots: { index: false, follow: true } };

export default function ThreadPage() {
  return <RequireAuth what="la comunitat"><ThreadView /></RequireAuth>;
}
