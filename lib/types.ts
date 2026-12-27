/** Dates are "YYYY-MM-DD" and months are "YYYY-MM", so they sort and compare as text. */
export interface Contract {
  number: string;
  title: string;
  titleAr?: string;
  unit: string;
  unitAr?: string;
  start: string;
  expiry: string;
  /** Payment in KWD, keyed by month. */
  payments: Record<string, number>;
}

export interface Dataset {
  /** null means the built-in sample data. */
  fileName: string | null;
  months: string[];
  contracts: Contract[];
}

export interface Settings {
  alertDays: number;
  /** null means "use today's date". */
  reportDate: string | null;
}

export type Lang = "en" | "ar";
export type Status = "upcoming" | "active" | "expiring" | "expired";
