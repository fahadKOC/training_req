"use client";

import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ContractNumber } from "@/components/ui/contract-number";
import { sumPayments } from "@/lib/contracts";
import type { Dataset } from "@/lib/types";

/** Lets the user check what was read before it replaces the current data. */
export function FilePreview({ dataset, ignored, onUse, onCancel }: {
  dataset: Dataset; ignored: string[]; onUse: () => void; onCancel: () => void;
}) {
  const { lang, t, f } = useApp();
  const { contracts, months, fileName } = dataset;
  return (
    <Card title={t.upload.ready} hint={fileName ?? undefined} action={
      <div className="flex flex-wrap gap-2">
        <Button onClick={onCancel}>{t.upload.cancel}</Button>
        <Button variant="primary" onClick={onUse}>{t.upload.use}</Button>
      </div>
    }>
      <p className="text-sm">{t.upload.summary(f.count(contracts.length), f.count(months.length))}{" "}
        {f.month(months[0])} – {f.month(months[months.length - 1])}</p>
      {ignored.length > 0 && <p className="mt-1 text-sm text-amber-900">{t.upload.ignored(ignored.join(", "))}</p>}
      <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
        {contracts.map((c) => (
          <li key={c.number} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
            <span><bdi className="font-medium">{(lang === "ar" && c.titleAr) || c.title}</bdi>{" "}
              <span className="text-muted">(<ContractNumber value={c.number} />)</span></span>
            <span className="tabular-nums">{f.money(sumPayments(c, months))}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
