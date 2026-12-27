"use client";

import { useApp } from "@/components/app-provider";

export function LanguageToggle() {
  const { lang, setLang, t } = useApp();
  const next = lang === "en" ? "ar" : "en";
  return (
    <button type="button" lang={next} onClick={() => setLang(next)}
      className="min-h-10 rounded-md border border-slate-300 px-3 text-sm font-medium hover:bg-slate-50">
      {t.switchLang}
    </button>
  );
}
