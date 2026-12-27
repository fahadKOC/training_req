"use client";

import { useApp } from "@/components/app-provider";
import { Icon } from "@/components/ui/icon";
import type { Issue } from "@/lib/excel";

const LIMIT = 15;

export function IssueList({ fileName, issues }: { fileName: string; issues: Issue[] }) {
  const { t, f } = useApp();
  const names: Record<string, string> = {
    number: t.table.number, title: t.table.contract, unit: t.table.unit, start: t.table.start, expiry: t.table.expiry,
  };
  const label = (i: Issue) => {
    if (!i.field) return "";
    if (i.code === "badAmount" || i.code === "duplicateMonth") return f.month(i.field);
    return i.code === "duplicateNumber" ? i.field : names[i.field] ?? i.field;
  };
  return (
    <div role="alert" className="flex gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-950">
      <Icon name="alert" className="mt-0.5 size-5" />
      <div className="min-w-0 wrap-break-word">
        <p className="font-semibold">{t.upload.failed(`\u2068${fileName}\u2069`)}</p>
        <p className="text-sm">{t.upload.fix}</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
          {issues.slice(0, LIMIT).map((i, n) => (
            <li key={n}>{i.row && <strong>{t.upload.row(f.count(i.row))}: </strong>}{t.issues[i.code](label(i))}</li>
          ))}
        </ul>
        {issues.length > LIMIT && <p className="mt-2 text-sm">{t.upload.more(f.count(issues.length - LIMIT))}</p>}
      </div>
    </div>
  );
}
