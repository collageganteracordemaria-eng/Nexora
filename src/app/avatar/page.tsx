"use client";

import { RequireAuth } from "@/components/shared/RequireAuth";
import { CharacterEditor } from "@/components/avatar/CharacterEditor";

export default function AvatarPage() {
  return (
    <RequireAuth what="l'editor de personatge">
      <main className="mx-auto max-w-[1500px] px-5 py-12 sm:px-10">
        <CharacterEditor />
      </main>
    </RequireAuth>
  );
}
