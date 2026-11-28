"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface GamePlayerProps {
  title: string;
  children: React.ReactNode;
}

export function GamePlayer({ title, children }: GamePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    function onChange() {
      setFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const enterFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (el?.requestFullscreen) {
      el.requestFullscreen().catch(() => setFullscreen(true));
    } else {
      setFullscreen(true);
    }
  }, []);

  const exitFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setFullscreen(false);
  }, []);

  return (
    <div
      ref={containerRef}
      className={
        fullscreen
          ? "fixed inset-0 z-[100] flex flex-col bg-background"
          : "flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
      }
    >
     
      <div className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-4 py-2.5">
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <button
          onClick={fullscreen ? exitFullscreen : enterFullscreen}
          className="rounded-md border border-border bg-surface-2 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary/50"
        >
          {fullscreen ? "Salir de pantalla completa ✕" : "Pantalla completa ⛶"}
        </button>
      </div>

      <div className={fullscreen ? "flex-1 overflow-auto" : "overflow-auto"}>
        {children}
      </div>
    </div>
  );
}