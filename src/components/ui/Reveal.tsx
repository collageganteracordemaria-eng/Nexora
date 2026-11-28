"use client";

import { useEffect, useRef } from "react";

export type RevealVariant = "up" | "left" | "right" | "scale" | "clip";

/**
 * Hace aparecer su contenido al entrar en pantalla al hacer scroll, con distintas entradas
 * (desde abajo, desde un lado, escalando o descubriéndose con una máscara).
 * Lo que ya se ve al cargar la página se deja tal cual (sin parpadeos), y sin JavaScript todo queda visible.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.setAttribute("data-v", variant);
    el.classList.add("reveal");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant]);

  const Component = Tag as React.ElementType;
  return (
    <Component ref={ref} className={className} style={delay ? ({ "--d": `${delay}s` } as React.CSSProperties) : undefined}>
      {children}
    </Component>
  );
}
