"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { useLang } from "@/components/lang-provider";
import { seriesColor, todayIso } from "@/lib/contracts";
import { getServerState, getState, subscribe, type AppState } from "@/lib/store";
import type { Contract, DataResult, Profile } from "@/lib/types";

export interface Filters {
  from: string | null;
  to: string | null;
  contract: string | null;
}
const noFilters: Filters = { from: null, to: null, contract: null };

interface AppContextValue {
  data: DataResult;
  /** The signed-in person. */
  me: Profile;
  /** Admins can upload files and give roles. */
  isAdmin: boolean;
  /** null until the browser has read its saved settings. */
  state: AppState | null;
  filters: Filters;
  setFilters: (filters: Filters) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ data, me, children }: {
  data: DataResult; me: Profile; children: React.ReactNode;
}) {
  const isAdmin = me.role === "admin";
  const [filters, setFilters] = useState(noFilters);
  const state = useSyncExternalStore(subscribe, getState, getServerState);

  const value = useMemo<AppContextValue>(
    () => ({ data, me, isAdmin, state, filters, setFilters }),
    [data, me, isAdmin, state, filters],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** The language and the loaded data. Screens without data, such as sign in, use useLang. */
export function useApp() {
  const lang = useLang();
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return { ...lang, ...value };
}

/** The loaded data with the current filters applied. Only for use inside a screen. */
export function useReport() {
  const { data, state, filters, setFilters } = useApp();
  if (!state || !data.dataset) throw new Error("useReport must be used after the data has loaded");
  const { dataset } = data;
  const { settings } = state;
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
  };
}
