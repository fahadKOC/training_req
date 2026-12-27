"use client";

import { useApp, useReport } from "@/components/app-provider";

/** Says which data is on screen and on what date the report is based. */
export function SourceNote() {
  const { t, f } = useApp();
  const { dataset, today } = useReport();
  return (
    <p className="min-w-0 flex-1 text-xs leading-snug text-muted sm:text-sm">
      <span className="block truncate font-medium text-navy sm:inline">
        <bdi>{dataset.fileName ?? t.sampleData}</bdi>
      </span>
      <span className="hidden sm:inline"> · </span>
      <span className="block truncate sm:inline">{t.asOf(f.date(today))}</span>
    </p>
  );
}
