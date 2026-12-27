"use client";

import { useApp, useReport } from "@/components/app-provider";
import { sumAll, sumMonth, sumPayments } from "@/lib/contracts";

export function MonthlyTable() {
  const { t, f } = useApp();
  const { contracts, months, titleOf } = useReport();
  const num = "px-3 py-2 text-end tabular-nums";
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.charts.monthly}>
      <table className="w-full text-sm">
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            <th scope="col" className="px-3 py-2 text-start font-medium">{t.charts.month}</th>
            {contracts.map((c) => (
              <th key={c.number} scope="col" className="min-w-28 px-3 py-2 text-end font-medium"><bdi>{titleOf(c)}</bdi></th>
            ))}
            <th scope="col" className="px-3 py-2 text-end font-medium">{t.charts.total}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {months.map((m) => (
            <tr key={m}>
              <th scope="row" className="px-3 py-2 text-start font-normal whitespace-nowrap">{f.month(m)}</th>
              {contracts.map((c) => <td key={c.number} className={num}>{f.amount(c.payments[m] ?? 0)}</td>)}
              <td className={`${num} font-medium`}>{f.amount(sumMonth(contracts, m))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-slate-300 font-semibold">
          <tr>
            <th scope="row" className="px-3 py-2 text-start">{t.charts.total}</th>
            {contracts.map((c) => <td key={c.number} className={num}>{f.amount(sumPayments(c, months))}</td>)}
            <td className={num}>{f.amount(sumAll(contracts, months))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
