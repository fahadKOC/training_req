"use client";

import { useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { MonthlyTable } from "@/components/reports/monthly-table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Swatch } from "@/components/ui/swatch";
import { MAX_SERIES, OTHER_COLOR, sumMonth } from "@/lib/contracts";
import { MonthTooltip } from "./month-tooltip";

export interface Series {
  key: string;
  name: string;
  color: string;
  values: number[];
}

/** Round axis steps that cover the largest value. */
function axisTicks(max: number) {
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

export function MonthlyChart({ className }: { className?: string }) {
  const { lang, t, f } = useApp();
  const { all, contracts, months, colorOf, titleOf } = useReport();
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);

  const own = contracts.filter((c) => all.indexOf(c) < MAX_SERIES);
  const rest = contracts.filter((c) => all.indexOf(c) >= MAX_SERIES);
  const series: Series[] = own.map((c) => ({
    key: c.number, name: titleOf(c), color: colorOf(c), values: months.map((m) => c.payments[m] ?? 0),
  }));
  if (rest.length) {
    series.push({ key: "other", name: t.charts.other, color: OTHER_COLOR, values: months.map((m) => sumMonth(rest, m)) });
  }
  const totals = months.map((m) => sumMonth(contracts, m));
  const max = Math.max(...totals);
  const ticks = max > 0 ? axisTicks(max) : [];
  const top = ticks[ticks.length - 1];
  // Show fewer month names on narrow screens so they do not touch.
  const every = (labels: number) => Math.ceil(months.length / labels);
  // The filter can shorten the period while a month is selected.
  const shown = active !== null && active < months.length ? active : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setActive(null);
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const forward = (e.key === "ArrowRight") === (lang === "en");
    setActive(shown === null ? 0 : Math.min(months.length - 1, Math.max(0, shown + (forward ? 1 : -1))));
  };

  return (
    <Card title={t.charts.monthly} hint={t.charts.monthlyHint} className={className}
      action={<Button aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? t.charts.showChart : t.charts.showTable}</Button>}>
      {asTable ? <MonthlyTable /> : max === 0 ? (
        <p className="py-20 text-center text-sm text-muted">{t.charts.noPayments}</p>
      ) : (
        <>
          <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {series.map((s) => (
              <li key={s.key} className="flex items-center gap-2"><Swatch color={s.color} /><bdi>{s.name}</bdi></li>
            ))}
          </ul>
          <div className="flex gap-2">
            <div aria-hidden className="relative h-60 w-9 shrink-0 text-xs text-muted">
              {ticks.map((v) => (
                <span key={v} dir="ltr" className="absolute end-0 translate-y-1/2" style={{ bottom: `${(v / top) * 100}%` }}>
                  {f.compact(v)}
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div role="group" tabIndex={0} aria-label={`${t.charts.monthly}. ${t.charts.keys}`}
                onKeyDown={onKeyDown} onBlur={() => setActive(null)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                className="relative h-60">
                {ticks.map((v) => (
                  <span key={v} aria-hidden className={`absolute inset-x-0 border-t ${v ? "border-line" : "border-slate-400"}`}
                    style={{ bottom: `${(v / top) * 100}%` }} />
                ))}
                <div className="absolute inset-0 flex">
                  {months.map((m, i) => (
                    <div key={m} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}
                      className={`flex min-w-0 flex-1 items-end justify-center px-px ${shown === i ? "bg-slate-500/10" : ""}`}>
                      <div className="flex w-full max-w-6 flex-col-reverse gap-0.5 sm:w-3/5" style={{ height: `${(totals[i] / top) * 100}%` }}>
                        {series.map((s) => s.values[i] > 0 && (
                          <span key={s.key} className="min-h-0 basis-0 last:rounded-t" style={{ background: s.color, flexGrow: s.values[i] }} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {shown !== null && (
                  <MonthTooltip month={months[shown]} index={shown} count={months.length} series={series} total={totals[shown]} />
                )}
              </div>
              <div aria-hidden className="mt-2 flex h-9 text-center text-xs leading-tight text-muted">
                {months.map((m, i) => (
                  <div key={m} className="flex min-w-0 flex-1 justify-center">
                    <span className={`shrink-0 whitespace-nowrap ${i % every(6) ? "hidden" : "sm:hidden"}`}>{f.monthShort(m)}<br />{f.year(m)}</span>
                    <span className={`hidden shrink-0 whitespace-nowrap ${i % every(9) ? "" : "sm:inline"}`}>{f.monthShort(m)}<br />{f.year(m)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
