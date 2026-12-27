"use client";

import { useApp, useReport } from "@/components/app-provider";
import { ContractNumber } from "@/components/ui/contract-number";
import { Icon } from "@/components/ui/icon";
import { daysBetween, getStatus } from "@/lib/contracts";

/** Always checks every contract, so a filter can never hide a warning. */
export function ExpiryAlert() {
  const { t, f } = useApp();
  const { all, today, settings, titleOf } = useReport();
  const expiring = all
    .filter((c) => getStatus(c, today, settings.alertDays) === "expiring")
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
  if (!expiring.length) return null;
  return (
    <div role="status" className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <Icon name="alert" className="mt-0.5 size-5" />
      <div className="min-w-0">
        <p className="font-semibold">{t.alert.title(f.days(settings.alertDays))}</p>
        <ul className="mt-1 space-y-1 text-sm">
          {expiring.map((c) => {
            const days = daysBetween(today, c.expiry);
            return (
              <li key={c.number}>
                <bdi className="font-medium">{titleOf(c)}</bdi> (<ContractNumber value={c.number} />){" "}
                {days === 0 ? t.alert.today(f.date(c.expiry)) : t.alert.item(f.days(days), f.date(c.expiry))}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
