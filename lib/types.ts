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
  | { status: "ready" | "empty" | "notConnected"; dataset: Dataset }
  | { status: "failed"; dataset?: undefined };

export interface Settings {
  alertDays: number;
  /** null means "use today's date". */
  reportDate: string | null;
}

export type Lang = "en" | "ar";
export type Status = "upcoming" | "active" | "expiring" | "expired";

export interface Profile {
  name: string;
  email: string;
  note: string;
}

export type ProfileResult = { status: "ready"; profile: Profile } | { status: "failed" };

export type AuthErrorCode =
  | "missingLogin" | "wrongLogin" | "badName" | "badEmail" | "emailUsed"
  | "weakPassword" | "longNote" | "tooMany" | "notConnected" | "failed";

/** What a sign in or sign up form gets back. The password is never sent back. */
export interface AuthFormState {
  error?: AuthErrorCode;
  values?: { name?: string; email?: string; note?: string };
}
