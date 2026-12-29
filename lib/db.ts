import "server-only";
import { createClient } from "@supabase/supabase-js";
import { sampleDataset } from "./sample-data";
import type { Contract, DataResult } from "./types";

// Supabase returns at most this many rows at a time.
const PAGE = 1000;

const address = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const connect = (url: string, key: string) =>
  createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

/** null when .env.local has no address or secret key yet. The secret key must never reach the browser. */
export function getDb() {
  const url = address();
  const key = process.env.SUPABASE_SECRET_KEY;
  // A publishable key cannot open the tables, so it counts as no key.
  if (!url || !key || key.startsWith("sb_publishable_")) return null;
  return connect(url, key);
}

/** With the publishable key, Supabase only shows the made-up sample contracts. */
function getSampleDb() {
  const url = address();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? connect(url, key) : null;
}

type Db = NonNullable<ReturnType<typeof getDb>>;

async function readContracts(db: Db) {
  const contracts: Contract[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data } = await db.from("contracts")
      .select("contract_number, title, unit, start_date, expiry_date, notes")
      .order("contract_number").range(from, from + PAGE - 1).throwOnError();
    for (const c of data) {
      contracts.push({
        number: c.contract_number, title: c.title, unit: c.unit,
        start: c.start_date, expiry: c.expiry_date, notes: c.notes ?? "", payments: {},
      });
    }
    if (data.length < PAGE) return contracts;
  }
}

/** Adds each payment to its contract and returns the months that have payments, in order. */
async function readPayments(db: Db, contracts: Contract[]) {
  const byNumber = new Map(contracts.map((c) => [c.number, c]));
  const months = new Set<string>();
  for (let from = 0; ; from += PAGE) {
    const { data } = await db.from("payments").select("contract_number, month, amount")
      .order("contract_number").order("month").range(from, from + PAGE - 1).throwOnError();
    for (const p of data) {
      const month = String(p.month).slice(0, 7);
      months.add(month);
      const contract = byNumber.get(p.contract_number);
      if (contract) contract.payments[month] = Number(p.amount);
    }
    if (data.length < PAGE) return [...months].sort();
  }
}

/** Everything the screens show. With no key, or an empty database, it is the made-up sample. */
export async function loadData(): Promise<DataResult> {
  const fullDb = getDb();
  const db = fullDb ?? getSampleDb();
  if (!db) return { status: "notConnected", dataset: sampleDataset };
  try {
    const contracts = await readContracts(db);
    if (!contracts.length) return { status: fullDb ? "empty" : "notConnected", dataset: sampleDataset };
    const [months, { data: uploads }] = await Promise.all([
      readPayments(db, contracts),
      db.from("uploads").select("file_name").order("id", { ascending: false }).limit(1).throwOnError(),
    ]);
    // The screens need at least one month, even before any payment is saved.
    if (!months.length) months.push(new Date().toISOString().slice(0, 7));
    return { status: fullDb ? "ready" : "readOnly", dataset: { fileName: uploads[0]?.file_name ?? "Supabase", months, contracts } };
  } catch (error) {
    console.error("Reading from Supabase failed:", error);
    return { status: "failed" };
  }
}
