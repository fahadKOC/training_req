"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Shown in place of a screen when the contracts could not be read. */
export function DataProblem() {
  const { t } = useApp();
  const router = useRouter();
  const [busy, start] = useTransition();
  return (
    <div role="alert">
      <Card title={t.db.failed}>
        <p className="text-sm">{t.db.failedHint}</p>
        <Button className="mt-4" disabled={busy} onClick={() => start(() => router.refresh())}>{t.db.retry}</Button>
      </Card>
    </div>
  );
}
