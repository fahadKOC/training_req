"use client";

import { useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { sampleDataset } from "@/lib/sample-data";
import { setState } from "@/lib/store";

export function ResetData() {
  const { t } = useApp();
  const { dataset, resetFilters } = useReport();
  const [asking, setAsking] = useState(false);
  if (!asking || dataset.fileName === null) {
    return <Button disabled={dataset.fileName === null} onClick={() => setAsking(true)}>{t.settings.reset}</Button>;
  }
  const reset = () => {
    setState({ dataset: sampleDataset });
    resetFilters();
    setAsking(false);
  };
  return (
    <div role="alert" className="space-y-3 text-sm">
      <p>{t.settings.resetConfirm}</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setAsking(false)}>{t.settings.cancel}</Button>
        <Button variant="primary" onClick={reset}>{t.settings.resetYes}</Button>
      </div>
    </div>
  );
}
