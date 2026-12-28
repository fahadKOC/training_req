export interface HijriDate {
  day: number;
  month: { en: string; ar: string };
  year: number;
}

export type HijriResult = HijriDate | "failed";

// Each date is asked for once and shared by every place that shows it.
const results = new Map<string, HijriResult>();
const waiting: string[] = [];
const pending = new Set<string>();
const listeners = new Set<() => void>();
// Aladhan allows 12 requests a second, so only a few run together.
const MAX_ACTIVE = 4;
let active = 0;

export const getHijri = (iso: string) => results.get(iso);

export function subscribeHijri(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Starts a lookup unless the date is known or already on its way. Failed dates are tried again. */
export function requestHijri(iso: string) {
  const known = results.get(iso);
  if (pending.has(iso) || (known && known !== "failed")) return;
  pending.add(iso);
  waiting.push(iso);
  next();
}

function next() {
  while (active < MAX_ACTIVE && waiting.length) {
    active++;
    void lookUp(waiting.shift()!);
  }
}

async function lookUp(iso: string) {
  try {
    const res = await fetch(`/api/hijri?date=${iso}`);
    results.set(iso, res.ok ? ((await res.json()) as HijriDate) : "failed");
  } catch {
    results.set(iso, "failed");
  }
  active--;
  pending.delete(iso);
  listeners.forEach((l) => l());
  next();
}
