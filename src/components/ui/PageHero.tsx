/** Cabecera común de las páginas interiores (misiones, comunidad, contacto, ayuda…). */
export function PageHero({
  kicker, title, text, image, accent = "violet", children, align = "left",
}: {
  kicker: string;
  title: React.ReactNode;
  text?: string;
  image?: string;
  accent?: "violet" | "cyan" | "pink" | "amber" | "lime";
  children?: React.ReactNode;
  align?: "left" | "center";
}) {
  const center = align === "center";
  const color = { violet: "--violet", cyan: "--cyan", pink: "--pink", amber: "--amber", lime: "--lime" }[accent];
  return (
    <section className="relative isolate overflow-hidden border-b border-line-2">
      {image && (
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="h-full w-full object-cover opacity-[0.14] grayscale" />
          <div className="absolute inset-0 bg-gradient-to-b from-void/40 via-void/75 to-void" />
        </div>
      )}
      <div className={`mx-auto max-w-[1800px] px-5 pb-14 pt-14 sm:px-10 xl:px-16 lg:pb-20 lg:pt-20 ${center ? "text-center" : ""}`}>
        <p className={`kicker ${center ? "justify-center" : ""}`} style={{ color: `rgb(var(${color}))` }}>{kicker}</p>
        <h1 className="display mt-5 text-[clamp(3.4rem,9vw,8rem)] leading-[0.88]">{title}</h1>
        {text && <p className={`mt-6 max-w-2xl text-lg text-dim sm:text-xl ${center ? "mx-auto" : ""}`}>{text}</p>}
        {children && <div className={`mt-9 flex flex-wrap gap-4 ${center ? "justify-center" : ""}`}>{children}</div>}
      </div>
      <span aria-hidden className="absolute bottom-0 left-0 h-[5px] w-28" style={{ background: `rgb(var(${color}))` }} />
    </section>
  );
}
