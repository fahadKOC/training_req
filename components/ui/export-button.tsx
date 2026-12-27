"use client";

import { useState } from "react";
import { downloadExcel } from "@/lib/excel";
import type { Contract } from "@/lib/types";
import { Button } from "./button";

export function ExportButton({ label, fileName, contracts, months }: {
  label: string; fileName: string; contracts: Contract[]; months: string[];
}) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await downloadExcel(contracts, months, fileName);
    } finally {
      setBusy(false);
    }
  };
  return <Button icon="download" disabled={busy || !contracts.length} onClick={run}>{label}</Button>;
}
