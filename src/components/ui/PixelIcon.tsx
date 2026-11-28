/**
 * Iconos de píxeles (8-bit) dibujados a mano. X = color principal, a = acento dorado, o = hueco.
 * Se pintan con rectángulos de celda entera, así que se ven nítidos a cualquier tamaño.
 */
const ICONS = {
  key: [
    "...........",
    ".XXXX......",
    "XXooXX.....",
    "XooooXXXXXX",
    "XXooXX.X.X.",
    ".XXXX..X.X.",
    "...........",
  ],
  pad: [
    "..XXXXXXXX..",
    ".XXXXXXXXXX.",
    "XXoXXXXXaXXX",
    "XooXXXXaXaXX",
    "XXoXXXXXaXXX",
    "XXXXXXXXXXXX",
    "XXX..XX..XXX",
    ".XX......XX.",
  ],
  trophy: [
    "XXXXXXXXXX",
    "XXXXXXXXXX",
    "XoXXXXXXoX",
    "XoXXXXXXoX",
    ".XXXXXXXX.",
    "..XXXXXX..",
    "...XXXX...",
    "....XX....",
    "....XX....",
    "..XXXXXX..",
  ],
  coin: [
    "...XXXX...",
    "..XXXXXX..",
    ".XXXaaXXX.",
    "XXXaXXaXXX",
    "XXXaXXaXXX",
    "XXXaXXaXXX",
    "XXXaXXaXXX",
    ".XXXaaXXX.",
    "..XXXXXX..",
    "...XXXX...",
  ],
  star: [
    "....XX....",
    "....XX....",
    "...XXXX...",
    "XXXXXXXXXX",
    ".XXXXXXXX.",
    "..XXXXXX..",
    "..XXXXXX..",
    ".XXX..XXX.",
    ".XX....XX.",
  ],
  bolt: [
    "....XXXX",
    "...XXXX.",
    "..XXXX..",
    ".XXXXXXX",
    "...XXXX.",
    "..XXX...",
    "..XX....",
    ".X......",
  ],
} as const;

export type PixelIconName = keyof typeof ICONS;

export function PixelIcon({ name, className = "h-12 w-12", color = "rgb(var(--violet))", accent = "rgb(var(--amber))" }: { name: PixelIconName; className?: string; color?: string; accent?: string }) {
  const rows: readonly string[] = ICONS[name];
  const w = Math.max(...rows.map((r) => r.length));
  return (
    <svg viewBox={`0 0 ${w} ${rows.length}`} className={className} shapeRendering="crispEdges" aria-hidden>
      {rows.flatMap((row, y) =>
        row.split("").map((ch, x) =>
          ch === "X" || ch === "a" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={ch === "a" ? accent : color} /> : null,
        ),
      )}
    </svg>
  );
}
