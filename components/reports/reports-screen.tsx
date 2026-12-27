"use client";

import { useApp, useReport } from "@/components/app-provider";
import { ContractTable } from "@/components/overview/contract-table";
import { ExpiryAlert } from "@/components/overview/expiry-alert";
import { FilterBar } from "@/components/overview/filter-bar";
import { StatCards } from "@/components/overview/stat-cards";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExportButton } from "@/components/ui/export-button";
import { PageHeader } from "@/components/ui/page-header";
import { MonthlyTable } from "./monthly-table";

export function ReportsScreen() {
  const { t } = useApp();
  const { contracts, months } = useReport();
  return (
    <>
      <PageHeader title={t.nav.reports} intro={t.reports.intro} actions={
        <>
          <ExportButton label={t.reports.excel} contracts={contracts} months={months}
            fileName={`contracts-report_${months[0]}_${months[months.length - 1]}.xlsx`} />
          <Button variant="primary" icon="print" onClick={() => window.print()}>{t.reports.print}</Button>
        </>
      } />
      <FilterBar />
      <StatCards />
      <ExpiryAlert />
      <ContractTable />
      <Card title={t.reports.byMonth}><MonthlyTable /></Card>
    </>
  );
}
