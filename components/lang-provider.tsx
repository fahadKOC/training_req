"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { createFormat, type Format } from "@/lib/format";
import { dictionaries, type Dictionary } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
  f: Format;
}

const LangContext = createContext<LangContextValue | null>(null);

/** The language of every screen, including sign in. */
export function LangProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState(initialLang);
  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang: (next) => {
        document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = next;
        document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
        setLangState(next);
      },
      t: dictionaries[lang],
      f: createFormat(lang),
    }),
    [lang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}
