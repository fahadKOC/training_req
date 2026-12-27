import { sampleDataset } from "./sample-data";
import type { Dataset, Settings } from "./types";

// Data and settings are kept in this browser only (localStorage).
const KEY = "contracts-overview-v1";

export interface AppState {
  dataset: Dataset;
  settings: Settings;
}

const defaults: AppState = {
  dataset: sampleDataset,
  settings: { alertDays: 90, reportDate: null },
};

let state: AppState | null = null;
const listeners = new Set<() => void>();

function load(): AppState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved) {
      return {
        dataset: saved.dataset ?? defaults.dataset,
        settings: { ...defaults.settings, ...saved.settings },
      };
    }
  } catch {
    // Storage is blocked or damaged: fall back to the sample data.
  }
  return defaults;
}

export const getState = () => (state ??= load());
export const getServerState = () => null;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Returns false when the browser could not save the change for next time. */
export function setState(patch: Partial<AppState>) {
  state = { ...getState(), ...patch };
  listeners.forEach((l) => l());
  try {
    // The sample is not saved, so later updates to it still show.
    const dataset = state.dataset.fileName === null ? null : state.dataset;
    localStorage.setItem(KEY, JSON.stringify({ dataset, settings: state.settings }));
    return true;
  } catch {
    return false;
  }
}
