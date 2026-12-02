import { ImageResponse } from "next/og";

export const alt = "NEXORA, videojocs gratuïts en línia creats a Mataró";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Mateix logo que la web (píxels), en un data URI perquè l'OG no depèn de fitxers externs.
const LOGO_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60' shape-rendering='crispEdges'>" +
  "<path d='M10 0h35v5h-35zM5 5h50v5h-50zM0 10h60v5h-60zM0 15h60v5h-60zM0 20h60v5h-60zM0 25h60v5h-60zM0 30h60v5h-60zM0 35h60v5h-60zM0 40h60v5h-60zM0 45h60v5h-60zM5 50h50v5h-50zM10 55h40v5h-40z' fill='#ff2e40'/>" +
  "<path d='M10 10h10v5h-10zM40 10h10v5h-10zM10 15h15v5h-15zM40 15h10v5h-10zM10 20h20v5h-20zM40 20h10v5h-10zM10 25h10v5h-10zM25 25h10v5h-10zM40 25h10v5h-10zM10 30h10v5h-10zM30 30h20v5h-20zM10 35h10v5h-10zM35 35h15v5h-15zM10 40h10v5h-10zM40 40h10v5h-10zM10 45h10v5h-10zM40 45h10v5h-10z' fill='#fff'/>" +
  "<rect x='50' width='5' height='5' fill='#f1bb36'/></svg>";
const LOGO_URI = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#f0ece4",
          background: "#0b0b0d",
          fontFamily: "sans-serif",
          borderLeft: "14px solid #ff2e40",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#ff2e40", fontSize: 26, letterSpacing: 8 }}>
          VIDEOJOCS FETS A MATARÓ
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_URI} width={220} height={220} alt="" />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: 6, lineHeight: 1 }}>NEXORA</div>
            <div style={{ fontSize: 48, color: "#ff2e40", fontWeight: 700 }}>Jocs gratuïts en línia</div>
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "#96928a" }}>
          nexoraplatform-alpha.vercel.app
        </div>
      </div>
    ),
    { ...size },
  );
}
