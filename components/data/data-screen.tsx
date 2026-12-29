"use client";

import { useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { Card } from "@/components/ui/card";
import { ExportButton } from "@/components/ui/export-button";
import { controlClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { ContractNote } from "./contract-note";
import { DataTable } from "./data-table";

export function DataScreen() {
  const { t, data } = useApp();
  const { all, dataset } = useReport();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = all.filter((c) =>
    [c.number, c.title, c.unit].some((v) => v.toLowerCase().includes(q)),
  );
  return (
    <>
      <PageHeader title={t.nav.data} intro={t.data.intro} actions={
        <ExportButton label={t.data.export} contracts={rows} months={dataset.months} fileName="contracts-data.xlsx" />
      } />
      <Card>
        <label className="mb-4 block max-w-sm">
          <span className="mb-1 block text-sm text-muted">{t.data.search}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={controlClass} />
        </label>
        {rows.length ? <DataTable rows={rows} /> : <p role="status" className="py-12 text-center text-muted">{t.data.none}</p>}
      </Card>
      {data.status === "ready" && rows.length > 0 && (
        <Card title={t.notes.title} hint={t.notes.hint}>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {rows.map((c) => <ContractNote key={c.number} contract={c} />)}
          </div>
        </Card>
      )}
    </>
  );
}
