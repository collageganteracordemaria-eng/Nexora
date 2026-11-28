"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BootLoader } from "@/components/ui/Boot";

type CurtainState = "idle" | "in" | "out";

/**
 * Feedback de navegación entre páginas:
 *  - barra de progreso de neón arriba, siempre que se pulsa un enlace interno;
 *  - si la página tarda más de ~140 ms, aparece una cortina discreta con el indicador de carga
 *    (en producción, con el prefetch, casi nunca llega a verse; en desarrollo sí).
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [barVisible, setBarVisible] = useState(false);
  const [curtain, setCurtain] = useState<CurtainState>("idle");

  const navigating = useRef(false);
  const curtainRef = useRef<CurtainState>("idle");
  const shownAt = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const firstRender = useRef(true);

  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };
  const setCurtainState = (state: CurtainState) => {
    curtainRef.current = state;
    setCurtain(state);
  };

  function start() {
    if (navigating.current) return;
    navigating.current = true;
    setBarVisible(true);
    setProgress(14);
    requestAnimationFrame(() => setProgress(72));
    later(() => {
      if (!navigating.current) return;
      shownAt.current = Date.now();
      setCurtainState("in");
    }, 140);
    later(finish, 10000); // seguridad: nunca se queda colgado
  }

  function finish() {
    if (!navigating.current) return;
    navigating.current = false;
    setProgress(100);
    later(() => {
      setBarVisible(false);
      setProgress(0);
    }, 380);
    if (curtainRef.current === "in") {
      const wait = Math.max(0, 320 - (Date.now() - shownAt.current));
      later(() => {
        setCurtainState("out");
        later(() => setCurtainState("idle"), 400);
      }, wait);
    }
  }

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      start();
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      timers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <div className="topbar" style={{ width: `${progress}%`, opacity: barVisible ? 1 : 0 }} aria-hidden />
      <div className="curtain" data-state={curtain} aria-hidden={curtain === "idle"} role="status">
        <BootLoader />
      </div>
    </>
  );
}
