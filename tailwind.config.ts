import type { Config } from "tailwindcss";

const rgb = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  // clases que se componen en el código (`tn-${kind}`) y Tailwind no podría detectar
  safelist: ["tn-lang", "tn-fw", "tn-tool", "tn-own"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "Impact", "Arial Narrow", "sans-serif"],
        // "tech" ya no usa la tipografía futurista: es la misma condensada de los títulos.
        tech: ["var(--font-display)", "Impact", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Cascadia Code", "JetBrains Mono", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        void: rgb("bg"),
        panel: rgb("surface"),
        panel2: rgb("surface-2"),
        line: "var(--line)",
        "line-2": "var(--line-2)",
        fg: rgb("text"),
        dim: rgb("muted"),
        // Nombres antiguos conservados; ahora apuntan a la paleta cálida.
        neon: {
          violet: rgb("violet"),
          cyan: rgb("cyan"),
          pink: rgb("pink"),
          lime: rgb("lime"),
          amber: rgb("amber"),
        },
        teja: rgb("violet"),
        mar: rgb("cyan"),
      },
      boxShadow: {
        hard: "4px 4px 0 rgb(var(--violet))",
        "hard-paper": "4px 4px 0 rgb(var(--text) / 0.9)",
        glow: "4px 4px 0 rgb(var(--violet))",
        "glow-cyan": "4px 4px 0 rgb(var(--cyan))",
        "glow-pink": "4px 4px 0 rgb(var(--pink))",
      },
    },
  },
  plugins: [],
};
export default config;
