"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { seriesColor, todayIso } from "@/lib/contracts";
import { createFormat, type Format } from "@/lib/format";
import { dictionaries, type Dictionary } from "@/lib/i18n";
import { getServerState, getState, subscribe, type AppState } from "@/lib/store";
import type { Contract, Lang } from "@/lib/types";

export interface Filters {
  from: string | null;
  to: string | null;
  contract: string | null;
}
const noFilters: Filters = { from: null, to: null, contract: null };

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
  f: Format;
  /** null until the browser has read its saved data. */
  state: AppState | null;
  filters: Filters;
  setFilters: (filters: Filters) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState(initialLang);
  const [filters, setFilters] = useState(noFilters);
  const state = useSyncExternalStore(subscribe, getState, getServerState);

  const value = useMemo<AppContextValue>(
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
      state,
      filters,
      setFilters,
    }),
    [lang, state, filters],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}

/** The loaded data with the current filters applied. Only for use inside a screen. */
export function useReport() {
  const { lang, state, filters, setFilters } = useApp();
  if (!state) throw new Error("useReport must be used after the data has loaded");
  const { dataset, settings } = state;
  const all = dataset.contracts;
  const valid = (m: string | null, fallback: string) => (m && dataset.months.includes(m) ? m : fallback);
  const from = valid(filters.from, dataset.months[0]);
  const to = valid(filters.to, dataset.months[dataset.months.length - 1]);
  const selected = all.find((c) => c.number === filters.contract) ?? null;

  return {
    dataset,
    settings,
    all,
    today: settings.reportDate ?? todayIso(),
    from,
    to,
    selected,
    contracts: selected ? [selected] : all,
    months: dataset.months.filter((m) => m >= from && m <= to),
    setFilters: (patch: Partial<Filters>) =>
      setFilters({ from, to, contract: selected?.number ?? null, ...patch }),
    resetFilters: () => setFilters(noFilters),
    isFiltered: Boolean(selected) || from !== dataset.months[0] || to !== dataset.months.at(-1),
    colorOf: (c: Contract) => seriesColor(all.indexOf(c)),
    titleOf: (c: Contract) => (lang === "ar" && c.titleAr) || c.title,
    unitOf: (c: Contract) => (lang === "ar" && c.unitAr) || c.unit,
  };
}
