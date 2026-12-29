"use client";

import { useApp, useReport } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { ContractNumber } from "@/components/ui/contract-number";
import { DateWithHijri } from "@/components/ui/date-with-hijri";
import { NoteText } from "@/components/ui/note-text";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStatus, sumAll, sumPayments } from "@/lib/contracts";

export function ContractTable() {
  const { t, f } = useApp();
  const { contracts, months, today, settings } = useReport();
  const th = "px-3 py-2 text-start font-medium";
  const td = "px-3 py-3";
  const rows = contracts.map((c) => ({
    c, status: getStatus(c, today, settings.alertDays), paid: f.amount(sumPayments(c, months)),
  }));
  const total = f.amount(sumAll(contracts, months));
  return (
    <Card title={t.table.title}>
      {/* Where the table does not fit: one block per contract */}
      <div className="@container">
      <ul className="divide-y divide-line @3xl:hidden print:hidden">
        {rows.map(({ c, status, paid }) => (
          <li key={c.number} className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-medium"><bdi>{c.title}</bdi></p>
              <StatusBadge status={status} />
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm [&_dd]:text-end [&_dt]:text-muted">
              <dt>{t.table.number}</dt><dd><ContractNumber value={c.number} /></dd>
              <dt>{t.table.unit}</dt><dd><bdi>{c.unit}</bdi></dd>
              <dt>{t.table.start}</dt><dd><DateWithHijri iso={c.start} /></dd>
              <dt>{t.table.expiry}</dt><dd><DateWithHijri iso={c.expiry} /></dd>
              <dt>{t.table.payments}</dt><dd className="font-medium">{paid}</dd>
              <dt>{t.notes.title}</dt><dd><NoteText value={c.notes} /></dd>
            </dl>
          </li>
        ))}
      </ul>
      {/* Wider screens and print: a table */}
      <div className="hidden overflow-x-auto @3xl:block print:block" tabIndex={0} role="region" aria-label={t.table.title}>
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              <th scope="col" className={th}>{t.table.number}</th>
              <th scope="col" className={th}>{t.table.contract}</th>
              <th scope="col" className={th}>{t.table.unit}</th>
              <th scope="col" className={th}>{t.table.start}</th>
              <th scope="col" className={th}>{t.table.expiry}</th>
              <th scope="col" className={th}>{t.table.status}</th>
              <th scope="col" className={th}>{t.notes.title}</th>
              <th scope="col" className={`${th} text-end!`}>{t.table.payments}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ c, status, paid }) => (
              <tr key={c.number}>
                <td className={td}><ContractNumber value={c.number} /></td>
                <th scope="row" className={`${td} min-w-32 text-start font-medium`}><bdi>{c.title}</bdi></th>
                <td className={td}><bdi>{c.unit}</bdi></td>
                <td className={td}><DateWithHijri iso={c.start} /></td>
                <td className={td}><DateWithHijri iso={c.expiry} /></td>
                <td className={td}><StatusBadge status={status} /></td>
                <td className={`${td} min-w-32`}><NoteText value={c.notes} /></td>
                <td className={`${td} text-end tabular-nums`}>{paid}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-slate-300 font-semibold">
            <tr>
              <th scope="row" colSpan={7} className={`${td} text-start`}>{t.table.total}</th>
              <td className={`${td} text-end tabular-nums`}>{total}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      </div>
    </Card>
  );
}
