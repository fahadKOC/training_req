import type { Contract, Status } from "./types";

const DAY = 86_400_000;

export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);

export function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getStatus(c: Contract, today: string, alertDays: number): Status {
  if (c.expiry < today) return "expired";
  if (c.start > today) return "upcoming";
  return daysBetween(today, c.expiry) <= alertDays ? "expiring" : "active";
}

export const isInForce = (c: Contract, today: string) =>
  c.start <= today && today <= c.expiry;

export const sumPayments = (c: Contract, months: string[]) =>
  months.reduce((sum, m) => sum + (c.payments[m] ?? 0), 0);

export const sumMonth = (contracts: Contract[], month: string) =>
  contracts.reduce((sum, c) => sum + (c.payments[month] ?? 0), 0);

export const sumAll = (contracts: Contract[], months: string[]) =>
  contracts.reduce((sum, c) => sum + sumPayments(c, months), 0);

/** The in-force contract that expires first. */
export const nextExpiry = (contracts: Contract[], today: string) =>
  contracts
    .filter((c) => isInForce(c, today))
    .sort((a, b) => a.expiry.localeCompare(b.expiry))[0];

/** Colour belongs to the contract's place in the file, so filters never repaint it. */
const SERIES = ["#345C89", "#2AA198", "#8A63C9", "#C2577A"];
export const OTHER_COLOR = "#94A3B8";
export const MAX_SERIES = SERIES.length;
export const seriesColor = (index: number) => SERIES[index] ?? OTHER_COLOR;
