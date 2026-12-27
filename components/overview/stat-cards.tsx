"use client";

import { useApp, useReport } from "@/components/app-provider";
import { isInForce, nextExpiry, sumAll } from "@/lib/contracts";
import { StatCard } from "./stat-card";

export function StatCards() {
  const { t, f } = useApp();
  const { contracts, months, today, titleOf } = useReport();
  const total = sumAll(contracts, months);
  const next = nextExpiry(contracts, today);
  const inForce = contracts.filter((c) => isInForce(c, today)).length;
  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
      <StatCard label={t.cards.total} value={f.moneyWhole(total)}
        note={`${f.month(months[0])} – ${f.month(months[months.length - 1])}`} />
      <StatCard label={t.cards.average} value={f.moneyWhole(total / months.length)}
        note={months.length === 1 ? t.cards.oneMonth : t.cards.months(f.count(months.length))} />
      <StatCard label={t.cards.inForce} value={t.cards.ofTotal(f.count(inForce), f.count(contracts.length))}
        note={t.asOf(f.date(today))} />
      <StatCard label={t.cards.next} value={next ? f.date(next.expiry) : "–"}
        note={next ? titleOf(next) : t.cards.none} />
    </div>
  );
}
