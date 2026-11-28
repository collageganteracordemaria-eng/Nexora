export function Stamp({ id, text, center, className = "" }: { id: string; text: string; center: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <path id={id} d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="#ffc41f" stroke="#16110e" strokeWidth="3" />
      <circle cx="60" cy="60" r="33" fill="#f4ecd8" stroke="#16110e" strokeWidth="3" />
      <g style={{ transformOrigin: "60px 60px", animation: "spin-slow 22s linear infinite" }}>
        <text fontSize="10.5" fontWeight="800" letterSpacing="2.1" fill="#16110e">
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </g>
      <text x="60" y="68" textAnchor="middle" fontSize="23" fill="#e5311d" style={{ fontFamily: "var(--font-display)", fontStretch: "70%", fontWeight: 900 }}>
        {center}
      </text>
    </svg>
  );
}
