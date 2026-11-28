import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { GameArt } from "@/components/ui/GameArt";

export function AuthShell({
  kicker,
  headline,
  art,
  children,
}: {
  kicker: string;
  headline: React.ReactNode;
  art: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid min-h-[calc(100vh-68px)] lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-line lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0">
          <GameArt slug={art} priority className="opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-void/30" />
          <div className="absolute inset-0 bg-[radial-gradient(700px_420px_at_20%_10%,rgb(var(--violet)/0.4),transparent_70%),radial-gradient(600px_400px_at_90%_90%,rgb(var(--pink)/0.3),transparent_70%)]" />
        </div>
        <Link href="/" className="relative m-10 inline-flex items-center gap-3">
          <Logo className="h-12 w-12 drop-shadow-[0_0_14px_rgba(139,92,246,0.8)]" />
          <span className="tech text-3xl">NE<span className="text-grad">X</span>ORA</span>
        </Link>
        <div className="relative px-10 pb-14">
          <p className="kicker mb-4">{kicker}</p>
          <h1 className="display text-[clamp(3.6rem,6.4vw,6.6rem)]">{headline}</h1>
        </div>
      </aside>
      <div className="flex items-center px-5 py-12 sm:px-10">
        <div className="panel mx-auto w-full max-w-md p-7 sm:p-9">{children}</div>
      </div>
    </section>
  );
}
