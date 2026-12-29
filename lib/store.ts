import type { Settings } from "./types";

// Settings are kept in this browser only (localStorage). Contracts are in Supabase.
const KEY = "contracts-overview-v1";

export interface AppState {
  settings: Settings;
}

const defaults: AppState = { settings: { alertDays: 90, reportDate: null } };

let state: AppState | null = null;
const listeners = new Set<() => void>();

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
  } catch {
    // Storage is blocked or damaged: use the defaults.
    return {};
  }
}

const load = (): AppState => ({ settings: { ...defaults.settings, ...readSaved().settings } });

export const getState = () => (state ??= load());
export const getServerState = () => null;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setState(patch: Partial<AppState>) {
  state = { ...getState(), ...patch };
  listeners.forEach((l) => l());
  try {
    // Keeps contracts that an older version of the app saved in this browser.
    localStorage.setItem(KEY, JSON.stringify({ ...readSaved(), settings: state.settings }));
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
}
