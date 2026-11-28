"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import ca from "@/i18n/ca/ca.json";
import es from "@/i18n/es/es.json";
import en from "@/i18n/en/en.json";
import fr from "@/i18n/fr/fr.json";
import de from "@/i18n/de.json";

export type Language = "ca" | "es" | "en" | "fr" | "de";
export type Vars = Record<string, string | number>;
/** Un text escrit en diversos idiomes (p. ex. a updates.json). Si falta un idioma, es fa servir el català. */
export type Localized = Partial<Record<Language, string>>;

/**
 * Tots els textos de la web viuen a `src/i18n/<idioma>.json` (claus planes amb punts).
 * Per afegir un text: posa la mateixa clau als cinc fitxers i usa `t("clau")`.
 * `{nom}` dins d'un text s'omple amb `t("clau", { nom: "valor" })`.
 */
const dictionaries: Record<Language, Record<string, string>> = { ca, es, en, fr, de };
const LOCALES: Record<Language, string> = { ca: "ca-ES", es: "es-ES", en: "en-GB", fr: "fr-FR", de: "de-DE" };

function format(text: string, vars?: Vars) {
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text;
}

type ContextValue = {
  language: Language;
  locale: string;
  setLanguage: (v: Language) => void;
  /** Tradueix una clau. Si no existeix en l'idioma, cau al català i, si tampoc, torna la clau. */
  t: (key: string, vars?: Vars) => string;
  /** Com `t`, però si la clau no existeix torna `fallback` (per a textos que poden no tenir traducció). */
  tr: (key: string, fallback: string) => string;
  /** Tria l'idioma actual d'un text multiidioma. */
  pick: (text: Localized | string | undefined) => string;
};

const LanguageContext = createContext<ContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLang] = useState<Language>("ca");

  useEffect(() => {
    let saved: Language | null = null;
    try { saved = localStorage.getItem("nexora_language") as Language | null; } catch { /* sense emmagatzematge */ }
    if (saved && dictionaries[saved]) {
      setLang(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const value = useMemo<ContextValue>(() => {
    const dict = dictionaries[language];
    return {
      language,
      locale: LOCALES[language],
      setLanguage: (v) => {
        setLang(v);
        try { localStorage.setItem("nexora_language", v); } catch { /* sense emmagatzematge */ }
        document.documentElement.lang = v;
      },
      t: (key, vars) => format(dict[key] ?? dictionaries.ca[key] ?? key, vars),
      tr: (key, fallback) => dict[key] ?? fallback,
      pick: (text) => (typeof text === "string" ? text : text?.[language] ?? text?.ca ?? ""),
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const c = useContext(LanguageContext);
  if (!c) throw new Error("useLanguage requires LanguageProvider");
  return c;
}