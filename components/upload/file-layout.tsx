"use client";

import { useApp } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { ExportButton } from "@/components/ui/export-button";
import { sampleDataset } from "@/lib/sample-data";

const HEADINGS = ["Contract Number", "Contract Title", "Controlling Unit", "Start Date", "Expiry Date"];

/** Explains the columns the Excel file needs. */
export function FileLayout() {
  const { t } = useApp();
  return (
    <Card title={t.upload.format} hint={t.upload.formatHint} action={
      <ExportButton label={t.upload.template} contracts={sampleDataset.contracts} months={sampleDataset.months} fileName="contracts-example.xlsx" />
    }>
      <ul className="flex flex-wrap gap-2 text-sm">
        {HEADINGS.map((h) => <li key={h} dir="ltr" className="rounded border border-line bg-page px-3 py-1.5">{h}</li>)}
        <li className="rounded border border-line bg-page px-3 py-1.5">{t.upload.monthCols}</li>
      </ul>
      <p className="mt-3 text-sm text-muted">{t.upload.dates} {t.upload.blanks}</p>
    </Card>
  );
}
