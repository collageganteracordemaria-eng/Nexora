import { RequireAuth } from "@/components/shared/RequireAuth";
import type { Metadata } from "next";
import { ThreadView } from "@/views/community/ThreadView";

export const metadata: Metadata = { title: "Fil de la comunitat" };

export default function ThreadPage() {
  return <RequireAuth what="la comunitat"><ThreadView /></RequireAuth>;
}
