/* Ilustraciones planas de los proyectos (se pintan con la paleta de la web). */
const RED = "rgb(var(--violet))";
const GOLD = "rgb(var(--amber))";
const PAPER = "rgb(var(--text))";
const LINE = "rgb(255 255 255 / 0.14)";
const SURF = "rgb(var(--surface))";
const SURF2 = "rgb(var(--surface-2))";

export function SceneSushi() {
  return (
    <g>
      <rect x="40" y="40" width="360" height="360" fill={SURF} stroke={LINE} strokeWidth="2" />
      {/* calles del mapa */}
      {[90, 170, 250, 330].map((y) => <rect key={`h${y}`} x="40" y={y} width="360" height="14" fill={SURF2} />)}
      {[100, 190, 280, 360].map((x) => <rect key={`v${x}`} x={x} y="40" width="14" height="360" fill={SURF2} />)}
      <path d="M107 330V177H197V97H287" fill="none" stroke={RED} strokeWidth="6" strokeLinejoin="round" strokeDasharray="14 8" />
      <circle cx="107" cy="330" r="12" fill={GOLD} />
      <rect x="276" y="76" width="22" height="22" fill={RED} />
      <rect x="282" y="82" width="10" height="10" fill="#fff" />
      {/* tarjeta de pedido */}
      <rect x="420" y="40" width="190" height="360" fill={SURF} stroke={LINE} strokeWidth="2" />
      <rect x="436" y="58" width="100" height="12" fill={PAPER} />
      <rect x="436" y="78" width="60" height="8" fill={LINE} />
      {["Rebut", "Preparant", "En camí", "Lliurat"].map((t, i) => (
        <g key={t}>
          <rect x="438" y={118 + i * 62} width="22" height="22" fill={i < 3 ? RED : "none"} stroke={i < 3 ? RED : LINE} strokeWidth="3" />
          {i < 3 && <path d={`M443 ${129 + i * 62}l5 5 8-9`} fill="none" stroke="#fff" strokeWidth="3" />}
          {i < 3 && i < 2 && <rect x="447" y={140 + i * 62} width="4" height="40" fill={RED} />}
          <text x="476" y={136 + i * 62} fontSize="22" fontWeight="700" fill={i === 2 ? PAPER : "rgb(150 146 138)"} style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>{t.toUpperCase()}</text>
        </g>
      ))}
    </g>
  );
}

export function SceneAgenda() {
  const marked = [3, 9, 10, 17, 23, 24];
  return (
    <g>
      <rect x="40" y="40" width="380" height="360" fill={SURF} stroke={LINE} strokeWidth="2" />
      <rect x="40" y="40" width="380" height="52" fill={RED} />
      <text x="62" y="76" fontSize="30" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-display)", letterSpacing: "0.1em" }}>JULIOL · LES SANTES</text>
      {Array.from({ length: 28 }, (_, i) => {
        const x = 62 + (i % 7) * 50;
        const y = 118 + Math.floor(i / 7) * 68;
        const on = marked.includes(i);
        return (
          <g key={i}>
            <rect x={x} y={y} width="42" height="56" fill={on ? GOLD : SURF2} />
            <text x={x + 21} y={y + 36} textAnchor="middle" fontSize="24" fontWeight="700" fill={on ? "#140a06" : "rgb(150 146 138)"} style={{ fontFamily: "var(--font-display)" }}>{i + 1}</text>
          </g>
        );
      })}
      {/* cartel de la fiesta */}
      <rect x="450" y="40" width="160" height="230" fill={SURF2} stroke={LINE} strokeWidth="2" />
      <rect x="466" y="58" width="128" height="104" fill={RED} />
      <path d="M466 162l40-50 30 30 24-30 34 50z" fill="#fff" opacity="0.9" />
      <rect x="466" y="180" width="110" height="12" fill={PAPER} />
      <rect x="466" y="202" width="80" height="8" fill={LINE} />
      <rect x="466" y="220" width="96" height="8" fill={LINE} />
      <rect x="450" y="290" width="160" height="110" fill={SURF} stroke={LINE} strokeWidth="2" />
      <text x="470" y="352" fontSize="64" fontWeight="700" fill={GOLD} style={{ fontFamily: "var(--font-display)" }}>24</text>
      <text x="470" y="382" fontSize="12" fill="rgb(150 146 138)" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.14em" }}>ESDEVENIMENTS</text>
    </g>
  );
}

export function SceneAtlas() {
  const code: Array<[number, number, string]> = [
    [0, 90, RED], [14, 140, PAPER], [14, 100, GOLD], [28, 170, PAPER], [28, 70, RED], [14, 120, GOLD], [0, 60, RED],
  ];
  return (
    <g>
      {/* código fuente en Atlas */}
      <rect x="30" y="50" width="230" height="340" fill={SURF} stroke={LINE} strokeWidth="2" />
      <rect x="30" y="50" width="230" height="36" fill={SURF2} />
      <text x="46" y="75" fontSize="16" fill="rgb(150 146 138)" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em" }}>ATLAS</text>
      {code.map(([ind, w, c], i) => <rect key={i} x={50 + ind} y={112 + i * 38} width={w} height="12" fill={c} opacity={c === PAPER ? 0.7 : 1} />)}
      {/* compilador */}
      <path d="M270 220h70" stroke={RED} strokeWidth="5" strokeDasharray="10 6" />
      <path d="M338 204l22 16-22 16z" fill={RED} />
      <text x="272" y="196" fontSize="14" fill={GOLD} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.16em" }}>COMPILA</text>
      {/* frameworks */}
      <rect x="370" y="50" width="240" height="160" fill={SURF} stroke={RED} strokeWidth="3" />
      <text x="388" y="96" fontSize="40" fontWeight="700" fill={PAPER} style={{ fontFamily: "var(--font-display)" }}>URANO</text>
      <text x="388" y="124" fontSize="13" fill={RED} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.2em" }}>FRONTEND</text>
      <rect x="388" y="146" width="90" height="38" fill={RED} />
      <rect x="488" y="146" width="90" height="38" fill="none" stroke={PAPER} strokeWidth="2" />
      <rect x="370" y="230" width="240" height="160" fill={SURF} stroke={GOLD} strokeWidth="3" />
      <text x="388" y="276" fontSize="40" fontWeight="700" fill={PAPER} style={{ fontFamily: "var(--font-display)" }}>GEA</text>
      <text x="388" y="304" fontSize="13" fill={GOLD} style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.2em" }}>BACKEND</text>
      {[0, 1, 2].map((i) => <rect key={i} x="388" y={324 + i * 20} width={[150, 110, 130][i]} height="8" fill={LINE} />)}
    </g>
  );
}
