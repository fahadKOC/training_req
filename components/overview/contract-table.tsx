"use client";

import { useApp, useReport } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { ContractNumber } from "@/components/ui/contract-number";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStatus, sumAll, sumPayments } from "@/lib/contracts";

export function ContractTable() {
  const { t, f } = useApp();
  const { contracts, months, today, settings, titleOf, unitOf } = useReport();
  const th = "px-3 py-2 text-start font-medium";
  const td = "px-3 py-3";
  const rows = contracts.map((c) => ({
    c, status: getStatus(c, today, settings.alertDays), paid: f.amount(sumPayments(c, months)),
  }));
  const total = f.amount(sumAll(contracts, months));
  return (
    <Card title={t.table.title}>
      {/* Phones: one block per contract */}
      <ul className="divide-y divide-line md:hidden print:hidden">
        {rows.map(({ c, status, paid }) => (
          <li key={c.number} className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-medium"><bdi>{titleOf(c)}</bdi></p>
              <StatusBadge status={status} />
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm [&_dd]:text-end [&_dt]:text-muted">
              <dt>{t.table.number}</dt><dd><ContractNumber value={c.number} /></dd>
              <dt>{t.table.unit}</dt><dd><bdi>{unitOf(c)}</bdi></dd>
              <dt>{t.table.start}</dt><dd>{f.date(c.start)}</dd>
              <dt>{t.table.expiry}</dt><dd>{f.date(c.expiry)}</dd>
              <dt>{t.table.payments}</dt><dd className="font-medium">{paid}</dd>
            </dl>
          </li>
        ))}
      </ul>
      {/* Wider screens and print: a table */}
      <div className="hidden overflow-x-auto md:block print:block" tabIndex={0} role="region" aria-label={t.table.title}>
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th scope="col" className={th}>{t.table.number}</th>
              <th scope="col" className={th}>{t.table.contract}</th>
              <th scope="col" className={th}>{t.table.unit}</th>
              <th scope="col" className={th}>{t.table.start}</th>
              <th scope="col" className={th}>{t.table.expiry}</th>
              <th scope="col" className={th}>{t.table.status}</th>
              <th scope="col" className={`${th} text-end!`}>{t.table.payments}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ c, status, paid }) => (
              <tr key={c.number}>
                <td className={td}><ContractNumber value={c.number} /></td>
                <th scope="row" className={`${td} text-start font-medium`}><bdi>{titleOf(c)}</bdi></th>
                <td className={td}><bdi>{unitOf(c)}</bdi></td>
                <td className={`${td} whitespace-nowrap`}>{f.date(c.start)}</td>
                <td className={`${td} whitespace-nowrap`}>{f.date(c.expiry)}</td>
                <td className={td}><StatusBadge status={status} /></td>
                <td className={`${td} text-end tabular-nums`}>{paid}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-slate-300 font-semibold">
            <tr>
              <th scope="row" colSpan={6} className={`${td} text-start`}>{t.table.total}</th>
              <td className={`${td} text-end tabular-nums`}>{total}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}
