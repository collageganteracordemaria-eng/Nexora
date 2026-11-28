import { getGameBySlug } from "@/data/games";

function MemoryArt() {
  const cards = [
    { x: 38, y: 40, c: "#22d3ee", up: true, r: -8 },
    { x: 118, y: 24, c: "#8b5cf6", up: false, r: 4 },
    { x: 198, y: 44, c: "#ff3d8b", up: true, r: -3 },
    { x: 278, y: 28, c: "#8b5cf6", up: false, r: 7 },
    { x: 78, y: 140, c: "#8b5cf6", up: false, r: 5 },
    { x: 158, y: 150, c: "#b6f23c", up: true, r: -5 },
    { x: 238, y: 136, c: "#8b5cf6", up: false, r: -6 },
  ];
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-hidden>
      <defs>
        <radialGradient id="mem-bg" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#1d1b45" />
          <stop offset="1" stopColor="#07070f" />
        </radialGradient>
        <filter id="mem-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="400" height="250" fill="url(#mem-bg)" />
      {cards.map((card) => (
        <g key={`${card.x}-${card.y}`} transform={`rotate(${card.r} ${card.x + 38} ${card.y + 52})`} filter="url(#mem-glow)">
          <rect x={card.x} y={card.y} width="76" height="104" rx="10" fill="#0e0f1d" stroke={card.c} strokeWidth="2.4" />
          {card.up ? (
            <>
              <circle cx={card.x + 38} cy={card.y + 52} r="20" fill="none" stroke={card.c} strokeWidth="3" />
              <circle cx={card.x + 38} cy={card.y + 52} r="7" fill={card.c} />
            </>
          ) : (
            <path d={`M${card.x + 38} ${card.y + 30}l16 22-16 22-16-22z`} fill="none" stroke={card.c} strokeWidth="2.4" strokeLinejoin="round" opacity="0.8" />
          )}
        </g>
      ))}
    </svg>
  );
}

function SoonArt() {
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-hidden>
      <defs>
        <radialGradient id="soon-bg" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#241a4a" />
          <stop offset="1" stopColor="#07070f" />
        </radialGradient>
        <filter id="soon-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="400" height="250" fill="url(#soon-bg)" />
      <rect x="28" y="24" width="344" height="202" rx="16" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="10 9" opacity="0.7" />
      <text x="200" y="176" textAnchor="middle" fontSize="150" fill="#8b5cf6" filter="url(#soon-glow)" style={{ fontFamily: "var(--font-tech)", fontWeight: 900 }}>?</text>
    </svg>
  );
}

/** Portada de un juego: su imagen real si la tiene, o una ilustración de neón dibujada en SVG. */
export function GameArt({ slug, className = "", priority = false }: { slug: string; className?: string; priority?: boolean }) {
  const game = getGameBySlug(slug);
  if (game?.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={game.cover}
        alt={game.title}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return <div className={`h-full w-full ${className}`}>{slug === "memory" ? <MemoryArt /> : <SoonArt />}</div>;
}
