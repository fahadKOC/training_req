/** Dates are "YYYY-MM-DD" and months are "YYYY-MM", so they sort and compare as text. */
export interface Contract {
  number: string;
  title: string;
  unit: string;
  start: string;
  expiry: string;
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

export const roles = ["user", "admin"] as const;
export type Role = (typeof roles)[number];
/** Any other value, or none, is not a role. */
export const toRole = (value: unknown): Role | null => roles.find((r) => r === value) ?? null;

export interface Profile {
  name: string;
  email: string;
  /** Only "admin" and "user" may enter the app. null means no access, also when blocked. */
  role: Role | null;
  /** The address of the photo, or null when there is none. */
  photo: string | null;
}

/** A row on the users page. */
export interface AppUser extends Profile {
  id: string;
  /** Stopped by an admin. The role is kept for later. */
  blocked: boolean;
}

export type ProfileResult = { status: "ready"; profile: Profile } | { status: "failed" };

export type AuthErrorCode =
  | "missingLogin" | "wrongLogin" | "noRole" | "blocked" | "badName" | "badEmail" | "emailUsed"
  | "weakPassword" | "tooMany" | "notConnected" | "failed";

export type PhotoResult = "saved" | "removed" | "badPhoto" | "failed";

export type SetPasswordResult = "saved" | "weakPassword" | "failed";

/** What a sign in or sign up form gets back. The password is never sent back. */
export interface AuthFormState {
  error?: AuthErrorCode;
  /** The account was made and now waits for an admin. */
  done?: boolean;
  values?: { name?: string; email?: string };
}
