"use client";

import { useApp } from "@/components/app-provider";
import { Swatch } from "@/components/ui/swatch";
import type { Series } from "./monthly-chart";

export function MonthTooltip({ month, index, count, series, total }: {
  month: string; index: number; count: number; series: Series[]; total: number;
}) {
  const { t, f } = useApp();
  // Sits beside the column, on the side with more room, and never leaves the chart.
  const firstHalf = index < count / 2;
  const offset = `min(${((firstHalf ? index + 1 : count - index) / count) * 100}%, 100% - 15rem)`;
  return (
    <div role="status" style={firstHalf ? { insetInlineStart: offset } : { insetInlineEnd: offset }}
      className="pointer-events-none absolute top-0 z-10 w-60 rounded-md border border-line bg-white p-3 text-xs shadow-lg">
      <p className="mb-2 font-semibold">{f.month(month)}</p>
      <dl className="space-y-1">
        {series.map((s) => (
          <div key={s.key} className="flex items-start justify-between gap-3">
            <dt className="flex items-baseline gap-2 text-muted"><Swatch color={s.color} /><bdi>{s.name}</bdi></dt>
            <dd className="font-medium tabular-nums">{f.amount(s.values[index])}</dd>
          </div>
        ))}
        {series.length > 1 && (
          <div className="flex justify-between gap-3 border-t border-line pt-1 font-semibold">
            <dt>{t.charts.total}</dt><dd className="tabular-nums">{f.amount(total)}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
