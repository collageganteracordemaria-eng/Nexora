export const LOGO_BADGE_PATH = "M10 0h35v5h-35zM5 5h50v5h-50zM0 10h60v5h-60zM0 15h60v5h-60zM0 20h60v5h-60zM0 25h60v5h-60zM0 30h60v5h-60zM0 35h60v5h-60zM0 40h60v5h-60zM0 45h60v5h-60zM5 50h50v5h-50zM10 55h40v5h-40z";
export const LOGO_N_PATH = "M10 10h10v5h-10zM40 10h10v5h-10zM10 15h15v5h-15zM40 15h10v5h-10zM10 20h20v5h-20zM40 20h10v5h-10zM10 25h10v5h-10zM25 25h10v5h-10zM40 25h10v5h-10zM10 30h10v5h-10zM30 30h20v5h-20zM10 35h10v5h-10zM35 35h15v5h-15zM10 40h10v5h-10zM40 40h10v5h-10zM10 45h10v5h-10zM40 45h10v5h-10z";

/**
 * Marca de NEXORA, en píxeles: insignia roja con las esquinas escalonadas, una N hecha de
 * bloques y un píxel ámbar (la nota) que cae en el hueco de la esquina. Plana, sin degradados.
 */
export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} shapeRendering="crispEdges" aria-hidden>
      <path d="M10 0h35v5h-35zM5 5h50v5h-50zM0 10h60v5h-60zM0 15h60v5h-60zM0 20h60v5h-60zM0 25h60v5h-60zM0 30h60v5h-60zM0 35h60v5h-60zM0 40h60v5h-60zM0 45h60v5h-60zM5 50h50v5h-50zM10 55h40v5h-40z" fill="rgb(var(--violet))" />
      <path d="M10 10h10v5h-10zM40 10h10v5h-10zM10 15h15v5h-15zM40 15h10v5h-10zM10 20h20v5h-20zM40 20h10v5h-10zM10 25h10v5h-10zM25 25h10v5h-10zM40 25h10v5h-10zM10 30h10v5h-10zM30 30h20v5h-20zM10 35h10v5h-10zM35 35h15v5h-15zM10 40h10v5h-10zM40 40h10v5h-10zM10 45h10v5h-10zM40 45h10v5h-10z" fill="#fff" />
      <rect x="50" y="0" width="5" height="5" fill="rgb(var(--amber))" />
    </svg>
  );
}

export function NexoraMark({ className = "h-5 w-5" }: { className?: string }) {
  return <Logo className={className} />;
}

/** Logotipo en texto: tipografía condensada de los títulos, con la X en el color de la marca. */
export function Wordmark({ className = "text-2xl" }: { className?: string; accent?: string }) {
  return (
    <span className={`display tracking-[0.06em] ${className}`}>
      NE<span className="text-neon-violet">X</span>ORA
    </span>
  );
}
