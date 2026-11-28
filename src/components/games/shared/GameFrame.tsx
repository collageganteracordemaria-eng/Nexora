"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Marco para juegos sin menú propio (Memory, Gegants Runner): título + pantalla completa. */
export function GameFrame({ title, children, fixedHeight = false }: { title: string; children: React.ReactNode; fixedHeight?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (fullscreen) {
      setFullscreen(false); // salir del modo "falso" (iPhone/Safari)
      return;
    }
    const el = ref.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => setFullscreen(true));
    else setFullscreen(true);
  }, [fullscreen]);

  return (
    <div
      ref={ref}
      className={
        fullscreen
          ? "fixed inset-0 z-[300] flex h-full w-full flex-col bg-void"
          : "overflow-hidden rounded-2xl border border-neon-violet/45 bg-void shadow-[0_0_60px_rgb(var(--violet)/0.22)]"
      }
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-panel/90 px-4 py-2.5">
        <span className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-neon-lime shadow-[0_0_10px_rgb(var(--lime))]" aria-hidden />
          <span className="display text-2xl">{title}</span>
        </span>
        <button type="button" onClick={toggle} className="btn btn-sm">
          {fullscreen ? "Sortir ✕" : "Pantalla completa"}
        </button>
      </div>
      <div
        className={fullscreen ? "min-h-0 flex-1 overflow-auto" : ""}
        style={!fullscreen && fixedHeight ? { height: "min(82vh, 740px)" } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
