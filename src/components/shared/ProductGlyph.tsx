
/** Iconos de los productos de la botiga, dibujados a mano en neón. */

export function ProductGlyph({
  sku,
  className = "h-14 w-14",
}: {
  sku: string;
  className?: string;
}) {
  const glow = (c: string) => ({
    filter: `drop-shadow(0 0 6px ${c})`,
  });

  const known = [
    "santes-neon",
    "santes-gold",
    "star-trail",
    "night-theme",
    "santes-dragon",
    "santes-drac",
    "dragon",
  ].includes(sku);

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      {/* NEON */}
      {sku === "santes-neon" && (
        <g style={glow("#22d3ee")} strokeWidth="3.5">
          <rect x="8" y="8" width="48" height="48" rx="8" stroke="#22d3ee" />
          <rect x="19" y="19" width="26" height="26" rx="4" stroke="#8b5cf6" />
          <circle cx="32" cy="32" r="3" fill="#ff3d8b" />
        </g>
      )}

      {/* GOLD */}
      {sku === "santes-gold" && (
        <g style={glow("#ffb020")} stroke="#ffb020" strokeWidth="3.5">
          <rect x="8" y="8" width="48" height="48" rx="8" />
          <path d="M16 42l-2-18 11 9 7-13 7 13 11-9-2 18z"
            fill="#ffb020" fillOpacity=".25" />
        </g>
      )}

      {/* STAR TRAIL */}
      {sku === "star-trail" && (
        <g style={glow("#ff3d8b")}>
          <path d="M8 50C22 48 30 38 36 22"
            stroke="#22d3ee" strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" />
          <path d="M44 6l6 14 14 2-11 10 3 15-12-8-12 8 3-15L22 22l14-2z"
            stroke="#ff3d8b" strokeWidth="3.5" fill="#ff3d8b" fillOpacity=".25" />
        </g>
      )}

      {/* NIGHT THEME */}
      {sku === "night-theme" && (
        <g style={glow("#8b5cf6")}>
          <circle cx="32" cy="32" r="25" fill="#0b0b14" stroke="#8b5cf6" strokeWidth="3" />
          <path d="M42 14a20 20 0 1 0 8 30A16 16 0 0 1 42 14z"
            fill="#8b5cf6" fillOpacity=".3" stroke="#8b5cf6" strokeWidth="3.5" />
        </g>
      )}

      {/* DRAGON */}
      {["santes-dragon", "santes-drac", "dragon"].includes(sku) && (
        <g
          style={glow("#22d3ee")}
          stroke="#22d3ee"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Wings */}
          <path
            d="M29 27L10 10L14 29L5 39L25 37"
            fill="#8b5cf6"
            fillOpacity=".3"
          />
          <path
            d="M35 27L54 10L50 29L59 39L39 37"
            fill="#8b5cf6"
            fillOpacity=".3"
          />

          {/* Body */}
          <path
            d="M21 38Q17 47 25 53L32 59L39 53Q47 47 43 38L40 29Q32 23 24 29Z"
            fill="#0e7490"
          />

          {/* Head */}
          <path
            d="M22 27L17 16L29 21Q32 18 35 21L47 16L42 29Q43 38 32 40Q21 38 22 27Z"
            fill="#164e63"
          />

          {/* Horns */}
          <path d="M23 22L17 8L30 19M41 22L47 8L34 19"
            fill="#fbbf24"
            stroke="#fbbf24"
          />

          {/* Eyes */}
          <circle cx="26" cy="29" r="2" fill="#facc15" stroke="none" />
          <circle cx="38" cy="29" r="2" fill="#facc15" stroke="none" />

          {/* Nose */}
          <path d="M29 35L32 37L35 35" stroke="#67e8f9" />

          {/* Tail */}
          <path d="M32 54Q19 58 17 48L11 52"
            stroke="#22d3ee"
            strokeWidth="3"
            fill="none"
          />
        </g>
      )}

      {/* FALLBACK */}
      {!known && (
        <g style={glow("#b6f23c")} stroke="#b6f23c" strokeWidth="3.5">
          <circle cx="32" cy="32" r="24" />
          <circle cx="32" cy="32" r="9" fill="#b6f23c" fillOpacity=".3" />
        </g>
      )}
    </svg>
  );
}
