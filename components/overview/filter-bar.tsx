"use client";

import { useApp, useReport } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/field";

const ALL = "";

export function FilterBar() {
  const { t, f } = useApp();
  const r = useReport();
  const months = r.dataset.months.map((m) => ({ value: m, label: f.month(m) }));
  return (
    <div role="group" aria-label={t.filters.label}
      className="grid grid-cols-2 items-end gap-3 rounded-lg border border-line bg-white p-4 md:grid-cols-[1fr_1fr_2fr_auto] print:hidden">
      <SelectField label={t.filters.from} value={r.from} options={months}
        onChange={(from) => r.setFilters({ from, to: from > r.to ? from : r.to })} />
      <SelectField label={t.filters.to} value={r.to} options={months}
        onChange={(to) => r.setFilters({ to, from: to < r.from ? to : r.from })} />
      <SelectField label={t.filters.contract} className="col-span-2 md:col-span-1"
        value={r.selected?.number ?? ALL}
        options={[{ value: ALL, label: t.filters.all }, ...r.all.map((c) => ({ value: c.number, label: r.titleOf(c) }))]}
        onChange={(number) => r.setFilters({ contract: number || null })} />
      <Button className="col-span-2 md:col-span-1" disabled={!r.isFiltered} onClick={r.resetFilters}>
        {t.filters.reset}
      </Button>
    </div>
  );
}
