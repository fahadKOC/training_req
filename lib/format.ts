import type { HijriDate } from "./hijri";
import type { Lang } from "./types";

// Arabic uses Arabic words with 0-9 digits, so figures match the Excel file.
const locale = (lang: Lang) => (lang === "ar" ? "ar-KW-u-nu-latn-ca-gregory" : "en-GB");

const asDate = (iso: string) => new Date(`${iso.length === 7 ? `${iso}-01` : iso}T00:00:00Z`);

export function createFormat(lang: Lang) {
  const loc = locale(lang);
  const date = (o: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(loc, { ...o, timeZone: "UTC" });
    return (iso: string) => f.format(asDate(iso));
  };
  const whole = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const exact = new Intl.NumberFormat(loc, { maximumFractionDigits: 3 });
  const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(loc, { style: "percent", maximumFractionDigits: 0 });
  const days = new Intl.NumberFormat(loc, { style: "unit", unit: "day", unitDisplay: "long" });
  const kwd = (text: string) => (lang === "ar" ? `${text} د.ك` : `KWD ${text}`);
  return {
    date: date({ day: "numeric", month: "short", year: "numeric" }),
    month: date({ month: "short", year: "numeric" }),
    monthShort: date({ month: "short" }),
    /** Arabic month names are shown without vowel marks, like the other months. */
    hijri: ({ day, month, year }: HijriDate) =>
      lang === "ar"
        ? `${day} ${month.ar.replace(/[\u064B-\u0652]/g, "")} ${year}\u00a0هـ`
        : `${day} ${month.en} ${year}\u00a0AH`,
    year: (iso: string) => iso.slice(0, 4),
    amount: (n: number) => exact.format(n),
    money: (n: number) => kwd(exact.format(n)),
    moneyWhole: (n: number) => kwd(whole.format(n)),
    compact: (n: number) => short.format(n),
    count: (n: number) => whole.format(n),
    percent: (n: number) => percent.format(n),
    days: (n: number) => days.format(n),
  };
}
export type Format = ReturnType<typeof createFormat>;
