"use client";

import { useApp, useReport } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { daysBetween, getStatus } from "@/lib/contracts";

export function ContractTimeline() {
  const { t, f } = useApp();
  const { contracts, today, settings, colorOf, titleOf } = useReport();
  const first = contracts.reduce((a, c) => (c.start < a ? c.start : a), contracts[0].start);
  const last = contracts.reduce((a, c) => (c.expiry > a ? c.expiry : a), contracts[0].expiry);
  // Whole years keep the axis easy to read.
  const from = `${first.slice(0, 4)}-01-01`;
  const endYear = +last.slice(0, 4) + 1;
  const span = daysBetween(from, `${endYear}-01-01`);
  const at = (iso: string) => (daysBetween(from, iso) / span) * 100;
  const years = Array.from({ length: endYear - +from.slice(0, 4) }, (_, i) => +from.slice(0, 4) + i);
  const step = Math.ceil(years.length / 6);
  const now = at(today);
  const showNow = now >= 0 && now <= 100;
  const anchor = now < 15 ? "" : now > 85 ? "-translate-x-full rtl:translate-x-full" : "-translate-x-1/2 rtl:translate-x-1/2";

  return (
    <Card title={t.charts.timeline} hint={t.charts.timelineHint}>
      {showNow && (
        <div className="relative mb-2 h-5 text-xs font-medium">
          <span className={`absolute whitespace-nowrap ${anchor}`} style={{ insetInlineStart: `${now}%` }}>
            {t.charts.today}: {f.date(today)}
          </span>
        </div>
      )}
      <ul className="space-y-4">
        {contracts.map((c) => (
          <li key={c.number}>
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <bdi className="font-medium">{titleOf(c)}</bdi>
              <StatusBadge status={getStatus(c, today, settings.alertDays)} />
              <span className="text-muted sm:ms-auto">{f.date(c.start)} – {f.date(c.expiry)}</span>
            </div>
            <div className="relative h-7 rounded bg-page">
              {years.slice(1).map((y) => (
                <span key={y} aria-hidden className="absolute inset-y-0 border-s border-slate-300" style={{ insetInlineStart: `${at(`${y}-01-01`)}%` }} />
              ))}
              <span className="absolute inset-y-1.5 rounded" title={`${titleOf(c)}: ${f.date(c.start)} – ${f.date(c.expiry)}`}
                style={{ insetInlineStart: `${at(c.start)}%`, width: `${Math.max(at(c.expiry) - at(c.start), 0.5)}%`, background: colorOf(c) }} />
              {showNow && (
                <span aria-hidden className="absolute -inset-y-1 w-1 -translate-x-1/2 border-x border-white bg-navy rtl:translate-x-1/2" style={{ insetInlineStart: `${now}%` }} />
              )}
            </div>
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-2 flex text-xs text-muted">
        {years.map((y, i) => <span key={y} className="min-w-0 flex-1">{i % step ? "" : y}</span>)}
      </div>
    </Card>
  );
}
