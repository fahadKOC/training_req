import type { CellValue, Workbook } from "exceljs";
import type { Contract, Dataset } from "./types";

export type IssueCode =
  | "notExcel" | "tooBig" | "unreadable" | "noHeader" | "missingColumn" | "noMonths"
  | "duplicateMonth" | "noRows" | "missingValue" | "badDate" | "badAmount"
  | "expiryBeforeStart" | "duplicateNumber";

export interface Issue {
  code: IssueCode;
  row?: number;
  /** The field or column heading the problem is in. */
  field?: string;
}

export type ParseResult =
  | { ok: true; dataset: Dataset; ignored: string[] }
  | { ok: false; issues: Issue[] };

type Field = "number" | "title" | "titleAr" | "unit" | "unitAr" | "start" | "expiry";
export const REQUIRED: Field[] = ["number", "title", "unit", "start", "expiry"];

const HEADERS: Record<Field, string[]> = {
  number: ["contract number", "contract no", "contract no.", "contract #", "رقم العقد"],
  title: ["contract title", "title", "عنوان العقد"],
  titleAr: ["contract title (arabic)", "title (arabic)", "عنوان العقد (عربي)"],
  unit: ["controlling unit", "unit", "الوحدة المسؤولة"],
  unitAr: ["controlling unit (arabic)", "unit (arabic)", "الوحدة المسؤولة (عربي)"],
  start: ["start date", "start", "تاريخ البدء"],
  expiry: ["expiry date", "expiry", "end date", "تاريخ الانتهاء"],
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAME =
  /^(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[\s\-/.,']+(\d{4}|\d{2})$/i;
const MAX_BYTES = 5 * 1024 * 1024;
const TOTAL_ROW = /^(grand |sub)?\s*total\b|^الإجمالي|^المجموع/i;

/** Unwraps formulas, rich text and links into a plain value. */
function plain(v: CellValue): string | number | Date | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date || typeof v === "number") return v;
  if (typeof v === "string") return v.trim() || null;
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((r) => r.text).join("").trim() || null;
    if ("result" in v) return plain(v.result as CellValue);
    if ("text" in v) return plain(v.text as CellValue);
    if ("error" in v) return String(v.error);
    // A formula with no stored result: report it instead of reading it as empty.
    return "#FORMULA";
  }
  return String(v);
}

function isoDate(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m - 1, d));
  const valid = date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return valid ? date.toISOString().slice(0, 10) : null;
}

/** Accepts Excel dates, YYYY-MM-DD and DD/MM/YYYY. */
function toDate(v: string | number | Date | null) {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  if (typeof v === "number") {
    // An Excel day count in a cell that is not formatted as a date.
    if (v < 20000 || v > 80000) return null;
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86_400_000).toISOString().slice(0, 10);
  }
  if (!v) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (m) return isoDate(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v);
  return m ? isoDate(+m[3], +m[2], +m[1]) : null;
}

/** Accepts Excel dates, "Jan 2026", "January-26", "2026-01" and "01/2026". */
function toMonth(v: string | number | Date | null) {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 7);
  if (typeof v !== "string") return null;
  const key = (y: number, m: number) =>
    m >= 1 && m <= 12 ? `${y}-${String(m).padStart(2, "0")}` : null;
  let m = MONTH_NAME.exec(v);
  if (m) return key(+m[2] < 100 ? 2000 + +m[2] : +m[2], MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1);
  m = /^(\d{4})[-/](\d{1,2})$/.exec(v);
  if (m) return key(+m[1], +m[2]);
  m = /^(\d{1,2})[-/](\d{4})$/.exec(v);
  return m ? key(+m[2], +m[1]) : null;
}

/** An empty cell is no payment. Returns null when the cell is not a valid amount. */
function toAmount(v: string | number | Date | null) {
  if (v === null || v === "-") return 0;
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/,|^KWD\s*/gi, "")) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const newWorkbook = async (): Promise<Workbook> => {
  const mod = await import("exceljs");
  return new (mod.default ?? mod).Workbook();
};

export async function parseExcel(file: File): Promise<ParseResult> {
  const fail = (...issues: Issue[]): ParseResult => ({ ok: false, issues });
  if (!/\.xlsx$/i.test(file.name)) return fail({ code: "notExcel" });
  if (file.size > MAX_BYTES) return fail({ code: "tooBig" });

  const book = await newWorkbook();
  try {
    await book.xlsx.load(await file.arrayBuffer());
  } catch {
    return fail({ code: "unreadable" });
  }
  const sheet = book.worksheets[0];
  if (!sheet) return fail({ code: "unreadable" });

  const cell = (r: number, c: number) => plain(sheet.getRow(r).getCell(c).value);
  const heading = (r: number, c: number) =>
    String(cell(r, c) ?? "").toLowerCase().replace(/\s+/g, " ");

  // The headings may sit below a title, so look through the first rows for them.
  let headerRow = 0;
  for (let r = 1; r <= Math.min(20, sheet.rowCount) && !headerRow; r++) {
    for (let c = 1; c <= sheet.columnCount; c++) {
      if (HEADERS.number.includes(heading(r, c))) headerRow = r;
    }
  }
  if (!headerRow) return fail({ code: "noHeader" });

  const columns: Partial<Record<Field, number>> = {};
  const monthColumns: { month: string; col: number; label: string }[] = [];
  const ignored: string[] = [];
  const issues: Issue[] = [];
  for (let c = 1; c <= sheet.columnCount; c++) {
    const text = heading(headerRow, c);
    if (!text) continue;
    const field = (Object.keys(HEADERS) as Field[]).find((f) => HEADERS[f].includes(text));
    const month = toMonth(cell(headerRow, c));
    if (field) columns[field] ??= c;
    else if (month) {
      if (monthColumns.some((m) => m.month === month)) issues.push({ code: "duplicateMonth", field: month });
      monthColumns.push({ month, col: c, label: month });
    } else ignored.push(String(cell(headerRow, c)));
  }
  for (const f of REQUIRED) if (!columns[f]) issues.push({ code: "missingColumn", field: f });
  if (!monthColumns.length) issues.push({ code: "noMonths" });
  if (issues.length) return fail(...issues);

  const contracts: Contract[] = [];
  for (let r = headerRow + 1; r <= sheet.rowCount; r++) {
    const get = (f: Field) => (columns[f] ? cell(r, columns[f]) : null);
    const text = (f: Field) => String(get(f) ?? "");
    const values = Array.from({ length: sheet.columnCount }, (_, i) => cell(r, i + 1));
    const first = values.find((v) => v !== null);
    if (first === undefined) continue;
    if (TOTAL_ROW.test(String(first))) continue;

    for (const f of REQUIRED) if (get(f) === null) issues.push({ code: "missingValue", row: r, field: f });
    const start = toDate(get("start"));
    const expiry = toDate(get("expiry"));
    if (get("start") !== null && !start) issues.push({ code: "badDate", row: r, field: "start" });
    if (get("expiry") !== null && !expiry) issues.push({ code: "badDate", row: r, field: "expiry" });
    if (start && expiry && expiry < start) issues.push({ code: "expiryBeforeStart", row: r });
    const number = text("number");
    if (number && contracts.some((c) => c.number === number)) {
      issues.push({ code: "duplicateNumber", row: r, field: number });
    }
    const payments: Record<string, number> = {};
    for (const { month, col, label } of monthColumns) {
      const amount = toAmount(cell(r, col));
      if (amount === null) issues.push({ code: "badAmount", row: r, field: label });
      else payments[month] = amount;
    }
    contracts.push({
      number,
      title: text("title"),
      titleAr: text("titleAr") || undefined,
      unit: text("unit"),
      unitAr: text("unitAr") || undefined,
      start: start ?? "",
      expiry: expiry ?? "",
      payments,
    });
  }
  if (!contracts.length) issues.push({ code: "noRows" });
  if (issues.length) return fail(...issues);

  const months = monthColumns.map((m) => m.month).sort();
  return { ok: true, dataset: { fileName: file.name, months, contracts }, ignored };
}

/** Saves contracts as an .xlsx file with the same layout that Upload Excel reads. */
export async function downloadExcel(contracts: Contract[], months: string[], fileName: string) {
  const book = await newWorkbook();
  const sheet = book.addWorksheet("Contracts", { views: [{ state: "frozen", xSplit: 2, ySplit: 1 }] });
  const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
  sheet.columns = [
    { header: "Contract Number", width: 20 },
    { header: "Contract Title", width: 36 },
    { header: "Contract Title (Arabic)", width: 36 },
    { header: "Controlling Unit", width: 28 },
    { header: "Controlling Unit (Arabic)", width: 28 },
    { header: "Start Date", width: 14, style: { numFmt: "dd/mm/yyyy" } },
    { header: "Expiry Date", width: 14, style: { numFmt: "dd/mm/yyyy" } },
    ...months.map((m) => ({
      header: `${MONTHS[+m.slice(5) - 1].replace(/^./, (l) => l.toUpperCase())} ${m.slice(0, 4)}`,
      width: 13,
      style: { numFmt: "#,##0.###" },
    })),
  ];
  for (const c of contracts) {
    sheet.addRow([
      c.number, c.title, c.titleAr ?? null, c.unit, c.unitAr ?? null, utc(c.start), utc(c.expiry),
      ...months.map((m) => c.payments[m] ?? 0),
    ]);
  }
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.eachCell((c) => {
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF14243A" } };
  });
  const url = URL.createObjectURL(new Blob([(await book.xlsx.writeBuffer()) as BlobPart]));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
