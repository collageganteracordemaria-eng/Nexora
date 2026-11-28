"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage, type Language } from "@/context/LanguageContext";

/**
 * Tradueix en directe els textos que vénen de la base de dades (noms i descripcions d'objectes…)
 * a l'idioma triat, amb la ruta /api/translate (Google Gemini, amb moltes versions i vot).
 *
 *   const at = useAutoTranslate(products.flatMap((p) => [p.name, p.description]));
 *   <h3>{at(p.name)}</h3>
 *
 * Mentre arriba la traducció (o si falla, o si no hi ha clau d'API) es veu el text original.
 * Les traduccions es guarden al navegador (localStorage) i al servidor, així que cada text
 * només es demana una vegada per idioma.
 */

/** Si saps en quin idioma estan escrits els textos de la BD, posa'l aquí (p. ex. "ca") i no es demanarà traduir-los a aquest idioma. */
const DB_TEXT_LANGUAGE: Language | null = null;

const LS_PREFIX = "nexora_autotr_v2_"; // v2: descarta les caches antigues que podien tenir textos sense traduir
const MAX_CHUNK_TEXTS = 30;
const MAX_CHUNK_CHARS = 12000;

/** No val la pena traduir res que no tingui lletres (números, emojis, símbols). */
const translatable = (x: string) => /\p{L}{2,}/u.test(x);

const LANG_LIST: Language[] = ["ca", "es", "en", "fr", "de"];
/** Clau de cerca: el text sense espais sobrants (igual que al servidor). */
const norm = (s: string) => s.trim().replace(/\s+/g, " ");
const store: Partial<Record<Language, Record<string, string>>> = {};
const pending = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const retryListeners = new Set<() => void>();
const RETRY_DEFAULT_S = 45;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
/** Quan Gemini no té quota o falla, torna-ho a provar passats uns segons (una sola vegada a la vegada). */
function scheduleRetry(seconds: number) {
  if (retryTimer) return;
  retryTimer = setTimeout(() => { retryTimer = null; retryListeners.forEach((l) => l()); }, Math.min(300, Math.max(5, seconds)) * 1000);
}

function table(lang: Language): Record<string, string> {
  if (!store[lang]) {
    let saved: Record<string, string> = {};
    try { saved = JSON.parse(localStorage.getItem(LS_PREFIX + lang) || "{}"); } catch { /* sense emmagatzematge */ }
    store[lang] = saved;
  }
  return store[lang]!;
}

function persist(lang: Language) {
  try { localStorage.setItem(LS_PREFIX + lang, JSON.stringify(store[lang] ?? {})); } catch { /* ple o bloquejat */ }
}

/** Carrega una vegada el diccionari `public/db-translations.json` (editable a mà). Té prioritat sobre la resta. */
let staticPromise: Promise<void> | null = null;
function loadStatic(): Promise<void> {
  if (!staticPromise) {
    staticPromise = fetch(`/db-translations.json?v=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { texts?: Record<string, Partial<Record<Language, string>>> } | null) => {
        if (!json?.texts) return;
        for (const lang of LANG_LIST) {
          const t = table(lang);
          for (const [src, tr] of Object.entries(json.texts)) {
            const v = tr?.[lang];
            if (typeof v === "string" && v) t[norm(src)] = v;
          }
        }
        notify();
      })
      .catch(() => { /* sense diccionari: només IA */ });
  }
  return staticPromise;
}

async function request(lang: Language, texts: string[]) {
  const keys = texts.map((t) => `${lang}\u0001${t}`);
  keys.forEach((k) => pending.add(k));
  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ texts, to: lang }),
    });
    if (!res.ok) { scheduleRetry(RETRY_DEFAULT_S); return; }
    const data = (await res.json()) as { translations?: Array<string | null>; enabled?: boolean; retryAfter?: number };
    if (!data.enabled || !data.translations || data.translations.length !== texts.length) return;
    const t = table(lang);
    let saved = 0;
    texts.forEach((src, i) => { const tr = data.translations![i]; if (typeof tr === "string") { t[norm(src)] = tr; saved++; } });
    if (saved) { persist(lang); notify(); }
    if (saved < texts.length) scheduleRetry(data.retryAfter ?? RETRY_DEFAULT_S);
  } catch { scheduleRetry(RETRY_DEFAULT_S); /* sense xarxa: es queden els originals */ }
  finally { keys.forEach((k) => pending.delete(k)); }
}

export function useAutoTranslate(texts: ReadonlyArray<string | null | undefined>): (text: string) => string {
  const { language } = useLanguage();
  const [version, setVersion] = useState(0);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const l = () => setVersion((v) => v + 1);
    const r = () => setRetryTick((v) => v + 1);
    listeners.add(l);
    retryListeners.add(r);
    return () => { listeners.delete(l); retryListeners.delete(r); };
  }, []);

  const unique = Array.from(new Set(texts.filter((x): x is string => !!x && translatable(x) && x.length <= 5200)));
  const signature = unique.join("\u0001");

  useEffect(() => {
    if (language === DB_TEXT_LANGUAGE || !signature) return;
    let cancelled = false;
    void loadStatic().then(() => {
      if (cancelled) return;
      const t = table(language);
      const todo = signature.split("\u0001").filter((x) => t[norm(x)] === undefined && !pending.has(`${language}\u0001${x}`));
      let batch: string[] = [];
      let chars = 0;
      for (const text of todo) {
        if (batch.length && (batch.length >= MAX_CHUNK_TEXTS || chars + text.length > MAX_CHUNK_CHARS)) { void request(language, batch); batch = []; chars = 0; }
        batch.push(text);
        chars += text.length;
      }
      if (batch.length) void request(language, batch);
      setVersion((v) => v + 1); // pinta de seguida el que ja hi ha al diccionari o a la caché del navegador
    });
    return () => { cancelled = true; };
  }, [language, signature, retryTick]);

  return useCallback(
    (text: string) => (language === DB_TEXT_LANGUAGE ? text : table(language)[norm(text)] ?? text),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, version],
  );
}