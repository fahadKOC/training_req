import type { Contract, Dataset } from "./types";

// Everything in this file is made up.
const months = Array.from({ length: 18 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 6 + i, 1));
  return d.toISOString().slice(0, 7);
});

const payments = (values: number[]) =>
  Object.fromEntries(months.map((m, i) => [m, values[i] ?? 0]));

const contracts: Contract[] = [
  {
    number: "SAMPLE-1001",
    title: "Oracle Application Licenses",
    titleAr: "تراخيص تطبيقات أوراكل",
    unit: "Business Systems Unit",
    unitAr: "وحدة أنظمة الأعمال",
    start: "2025-07-01",
    expiry: "2028-06-30",
    payments: payments([
      42000, 42000, 42000, 43500, 43500, 43500, 44250, 44250, 44250, 44250,
      46000, 46000, 47500, 47500, 47500, 48200, 48200, 48200,
    ]),
  },
  {
    number: "SAMPLE-1002",
    title: "Oracle Database Licenses",
    titleAr: "تراخيص قواعد بيانات أوراكل",
    unit: "Data Platforms Unit",
    unitAr: "وحدة منصات البيانات",
    start: "2025-03-01",
    expiry: "2027-02-28",
    payments: payments([
      31500, 31500, 31500, 31500, 33000, 33000, 33000, 33000, 34800, 34800,
      34800, 34800, 34800, 36250, 36250, 36250, 36250, 36250,
    ]),
  },
  {
    number: "SAMPLE-1003",
    title: "Oracle Advanced Security Licenses",
    titleAr: "تراخيص الأمان المتقدم من أوراكل",
    unit: "Information Security Unit",
    unitAr: "وحدة أمن المعلومات",
    start: "2025-10-01",
    expiry: "2027-09-30",
    payments: payments([
      0, 0, 0, 12250, 12250, 12250, 12250, 12250, 12250, 13100, 13100, 13100,
      13100, 13100, 13100, 13900, 13900, 13900,
    ]),
  },
];

export const sampleDataset: Dataset = { fileName: null, months, contracts };
