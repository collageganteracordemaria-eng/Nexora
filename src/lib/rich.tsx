import type { ReactNode } from "react";

/**
 * Converteix un text de traducció en nodes de React:
 *  - `*text*`   → <em> (o el que retorni `em`)
 *  - `**text**` → <strong>
 *  - `\n`       → <br />
 */
export function rich(text: string, em?: (s: string, key: string) => ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  text.split("\n").forEach((line, li) => {
    if (li > 0) out.push(<br key={`br${li}`} />);
    line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach((part, pi) => {
      if (!part) return;
      const key = `${li}-${pi}`;
      if (part.startsWith("**")) out.push(<strong key={key} className="font-semibold text-fg">{part.slice(2, -2)}</strong>);
      else if (part.startsWith("*")) out.push(em ? em(part.slice(1, -1), key) : <em key={key}>{part.slice(1, -1)}</em>);
      else out.push(part);
    });
  });
  return out;
}