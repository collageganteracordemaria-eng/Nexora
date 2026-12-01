"use client";

import { RequireAuth } from "@/components/shared/RequireAuth";
import { CharacterEditor } from "@/components/avatar/CharacterEditor";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Editor de personatge", description: "Personalitza el teu personatge de NEXORA.", pathname: "/avatar", index: false });

export default function AvatarPage() {
  return (
    <RequireAuth what="l'editor de personatge">
      <main className="mx-auto max-w-[1500px] px-5 py-12 sm:px-10">
        <CharacterEditor />
      </main>
    </RequireAuth>
  );
}
