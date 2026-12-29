"use client";

import { useApp, useReport } from "@/components/app-provider";
import { ContractNumber } from "@/components/ui/contract-number";
import { NoteText } from "@/components/ui/note-text";
import { sumPayments } from "@/lib/contracts";
import type { Contract } from "@/lib/types";

export function DataTable({ rows }: { rows: Contract[] }) {
  const { t, f } = useApp();
  const { dataset } = useReport();
  const th = "px-3 py-2 text-start font-medium whitespace-nowrap";
  const td = "px-3 py-3 whitespace-nowrap";
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.nav.data}>
      <table className="w-full text-sm">
        <thead className="border-b border-line bg-page text-muted">
          <tr>
            <th scope="col" className={`${th} sticky start-0 bg-page`}>{t.table.number}</th>
            <th scope="col" className={th}>{t.table.contract}</th>
            <th scope="col" className={th}>{t.table.unit}</th>
            <th scope="col" className={th}>{t.table.start}</th>
            <th scope="col" className={th}>{t.table.expiry}</th>
            <th scope="col" className={th}>{t.notes.title}</th>
            {dataset.months.map((m) => <th key={m} scope="col" className={`${th} text-end!`}>{f.month(m)}</th>)}
            <th scope="col" className={`${th} text-end!`}>{t.table.total}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((c) => (
            <tr key={c.number}>
              <th scope="row" className={`${td} sticky start-0 bg-white text-start font-medium`}><ContractNumber value={c.number} /></th>
              <td className={td}><bdi>{c.title}</bdi></td>
              <td className={td}><bdi>{c.unit}</bdi></td>
              <td className={td}>{f.date(c.start)}</td>
              <td className={td}>{f.date(c.expiry)}</td>
              <td className="min-w-48 px-3 py-3"><NoteText value={c.notes} /></td>
              {dataset.months.map((m) => <td key={m} className={`${td} text-end tabular-nums`}>{f.amount(c.payments[m] ?? 0)}</td>)}
              <td className={`${td} text-end font-semibold tabular-nums`}>{f.amount(sumPayments(c, dataset.months))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
