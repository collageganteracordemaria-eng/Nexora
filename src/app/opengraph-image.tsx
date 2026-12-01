import { ImageResponse } from "next/og";

export const alt = "NEXORA, videojocs gratuïts en línia creats a Mataró";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          color: "#f6f4ff",
          background: "linear-gradient(135deg, #090814 0%, #17102c 55%, #071a25 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px", color: "#c7a6ff", fontSize: 24, letterSpacing: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, background: "#b67aff" }} />
          VIDEOJOCS FETS A MATARÓ
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>NEXORA</div>
          <div style={{ fontSize: 48, color: "#d8c6ff" }}>Videojocs gratuïts en línia</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 25, color: "#b9b4c8" }}>
          <span>Juga des del navegador · Santes Tiles</span>
          <span style={{ color: "#7ce4e8" }}>NEXORA</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
