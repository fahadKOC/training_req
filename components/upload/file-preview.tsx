"use client";

import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContractNumber } from "@/components/ui/contract-number";
import { sumPayments } from "@/lib/contracts";
import type { Dataset } from "@/lib/types";

/** Lets the user check what was read before it is saved to the database. */
export function FilePreview({ dataset, ignored, busy, onUse, onCancel }: {
  dataset: Dataset; ignored: string[]; busy: boolean; onUse: () => void; onCancel: () => void;
}) {
  const { t, f } = useApp();
  const { contracts, months, fileName } = dataset;
  return (
    <Card title={t.upload.ready} hint={fileName ?? undefined} action={
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} onClick={onCancel}>{t.upload.cancel}</Button>
        <Button variant="primary" disabled={busy} onClick={onUse}>{busy ? t.db.saving : t.upload.use}</Button>
      </div>
    }>
      <p className="text-sm">{t.upload.summary(f.count(contracts.length), f.count(months.length))}{" "}
        {f.month(months[0])} – {f.month(months[months.length - 1])}</p>
      <p className="mt-1 text-sm text-muted">{t.upload.merge} {t.upload.blanks}</p>
      {ignored.length > 0 && <p className="mt-1 text-sm text-amber-900">{t.upload.ignored(ignored.join(", "))}</p>}
      <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
        {contracts.map((c) => (
          <li key={c.number} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
            <span><bdi className="font-medium">{c.title}</bdi>{" "}
              <span className="text-muted">(<ContractNumber value={c.number} />)</span></span>
            <span className="tabular-nums">{f.money(sumPayments(c, months))}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
