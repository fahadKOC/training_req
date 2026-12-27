"use client";

import { useApp, useReport } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { sumPayments } from "@/lib/contracts";

export function ContractBars() {
  const { t, f } = useApp();
  const { contracts, months, colorOf, titleOf } = useReport();
  const rows = contracts
    .map((c) => ({ c, value: sumPayments(c, months) }))
    .sort((a, b) => b.value - a.value);
  const max = Math.max(...rows.map((r) => r.value));
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  return (
    <Card title={t.charts.byContract} hint={t.charts.byContractHint}>
      <ul className="space-y-6">
        {rows.map(({ c, value }) => (
          <li key={c.number}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <bdi>{titleOf(c)}</bdi>
              <span className="font-semibold tabular-nums">{f.amount(value)}</span>
            </div>
            <div className="h-5 rounded-e bg-page">
              <div className="h-full rounded-e" style={{ width: `${max ? (value / max) * 100 : 0}%`, background: colorOf(c) }} />
            </div>
            <p className="mt-1 text-xs text-muted">{t.table.share}: {f.percent(total ? value / total : 0)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
