"use client";

import { Children, cloneElement, Fragment, isValidElement, useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ Split
   Titular que se escribe palabra a palabra: cada palabra sube desde una máscara. */
function splitNode(node: React.ReactNode, counter: { i: number }): React.ReactNode {
  if (typeof node === "string") {
    return node.split(/(\s+)/).map((part, k) => {
      if (part === "") return null;
      if (/^\s+$/.test(part)) return part;
      return (
        <span key={k} className="wm">
          <span className="wi" style={{ "--i": counter.i++ } as React.CSSProperties}>{part}</span>
        </span>
      );
    });
  }
  if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{splitNode(n, counter)}</Fragment>);
  if (isValidElement<{ children?: React.ReactNode }>(node)) {
    if (node.type === "br") return node;
    return cloneElement(node, undefined, splitNode(node.props.children, counter));
  }
  return node;
}

export function Split({ children, as: Tag = "h2", className = "" }: { children: React.ReactNode; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("split-ready");
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Component = Tag as React.ElementType;
  return (
    <Component ref={ref} className={`split ${className}`}>
      {splitNode(Children.toArray(children), { i: 0 })}
    </Component>
  );
}

/* ------------------------------------------------------------ ScrollWords
   Frase grande cuyas palabras se van "encendiendo" a medida que haces scroll. Las palabras entre *asteriscos* toman el color de acento. */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const words = text.split(/\s+/).filter(Boolean).map((w) => (w.startsWith("*") ? { w: w.replace(/\*/g, ""), acc: true } : { w, acc: false }));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".sw"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (r.height + vh * 0.3)));
      const lit = p * (spans.length + 1);
      spans.forEach((s, i) => s.classList.toggle("on", i < lit));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <p ref={ref} className={className}>
      {words.map((x, i) => (
        <span key={i} className={`sw ${x.acc ? "acc" : ""}`}>{x.w}{" "}</span>
      ))}
    </p>
  );
}

/* --------------------------------------------------------------- CountUp */
export function CountUp({ to, prefix = "", suffix = "", duration = 1400, className = "" }: { to: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") { setValue(to); return; }
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / duration);
        setValue(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [to, duration]);

  return <span ref={ref} className={className} aria-label={`${prefix}${to}${suffix}`}>{prefix}{value}{suffix}</span>;
}

/* -------------------------------------------------------------- Parallax */
export function Parallax({ children, speed = 0.15, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "20% 0px" });
    io.observe(el);
    const update = () => {
      raf = 0;
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const offset = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [speed]);
  return <div ref={ref} className={className} style={{ willChange: "transform" }}>{children}</div>;
}

/* ---------------------------------------------------------- ScrollProgress
   Barra de lectura: línea roja fina que se llena al bajar la página. */
export function ScrollProgress() {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <span ref={ref} aria-hidden className="pointer-events-none absolute bottom-[-1px] left-0 h-[3px] w-full origin-left scale-x-0 bg-neon-violet" />;
}

/* -------------------------------------------------------------- TypeCode
   Bloque de código que se escribe solo al entrar en pantalla. */
export function TypeCode({ code, className = "" }: { code: string; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") { setN(code.length); setStarted(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [code]);

  useEffect(() => {
    if (!started || n >= code.length) return;
    const id = setTimeout(() => setN((v) => Math.min(code.length, v + 2)), 18);
    return () => clearTimeout(id);
  }, [started, n, code]);

  return (
    <div ref={ref} className="relative">
      <pre aria-hidden className={`invisible ${className}`}><code>{code}</code></pre>
      <pre className={`absolute inset-0 ${className}`}><code>{code.slice(0, n)}{n < code.length && started && <span className="blink">▌</span>}</code></pre>
    </div>
  );
}
