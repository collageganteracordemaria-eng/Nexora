import Link from "next/link";
export default function Page() {
 return <main className="mx-auto min-h-[75vh] max-w-[1800px] px-6 py-16 md:px-12 lg:py-24">
  <p className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-[#b8f34a]">NEXORA / LIBRARY</p>
  <h1 className="max-w-5xl text-5xl font-black tracking-tight md:text-7xl">Tu biblioteca</h1>
  <p className="mt-5 text-xl text-[#c4c8cc]">Tus juegos, a un clic.</p>
  <section className="mt-12 rounded-2xl border border-[#34383d] bg-[#1b1e21] p-8 md:p-12">
   <p className="max-w-2xl text-lg text-[#aeb4b9]">Aquí tienes los juegos que has explorado y tus partidas recientes.</p>
   <Link href="/games" className="btn btn-red mt-7 inline-flex">Explorar juegos <span aria-hidden>→</span></Link>
  </section>
 </main>;
}
