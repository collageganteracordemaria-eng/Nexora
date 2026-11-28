import Link from "next/link";

export function LoginPrompt({ title, next, text = "Inicia sessió o crea un compte gratuït per continuar." }: { title: string; next: string; text?: string }) {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
      <div className="panel panel-glow px-6 py-14 sm:px-12">
        <p className="kicker justify-center">Zona de jugadors</p>
        <h1 className="display mt-4 text-[clamp(3.4rem,10vw,7rem)]"><span className="text-grad">{title}</span></h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-dim">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href={`/login?next=${next}`} className="btn btn-primary">Entrar</Link>
          <Link href={`/register?next=${next}`} className="btn">Crear compte</Link>
        </div>
      </div>
    </section>
  );
}
