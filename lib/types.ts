/** Dates are "YYYY-MM-DD" and months are "YYYY-MM", so they sort and compare as text. */
export interface Contract {
  number: string;
  title: string;
  unit: string;
  start: string;
  expiry: string;
  /** Typed in the app, never read from Excel. */
  notes?: string;
  /** Payment in KWD, keyed by month. A month with no saved amount is left out. */
  payments: Record<string, number>;
}

export interface Dataset {
  /** The last uploaded file. null means the built-in sample data. */
  fileName: string | null;
  months: string[];
  contracts: Contract[];
}

/** What came back from the database. */
export type DataResult =
  | { status: "ready" | "readOnly" | "empty" | "notConnected"; dataset: Dataset }
  | { status: "failed"; dataset?: undefined };

export interface Settings {
  alertDays: number;
  /** null means "use today's date". */
  reportDate: string | null;
}

export type Lang = "en" | "ar";
export type Status = "upcoming" | "active" | "expiring" | "expired";
